'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import { getPaynectaClient } from '@/lib/paynecta';

export type ActivationState = {
  error?: string;
  reference?: string;
};

export interface ActivationStatusResult {
  status: 'pending' | 'completed' | 'failed';
  reason?: string;
  mpesaReceipt?: string;
}

/**
 * Normalise a Kenyan mobile number into 2547XXXXXXXX.
 */
function normalizeKenyanPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('254') && digits.length === 12) return digits;
  if (digits.startsWith('0') && digits.length === 10) return `254${digits.slice(1)}`;
  if (digits.length === 9) return `254${digits}`;
  return null;
}

/**
 * Initiate a Paynecta STK push for the KES 100 activation fee.
 * Saves a pending payment row, returns a reference the client can poll.
 *
 * Once Paynecta creds are wired (#16), this calls
 * `paynecta.payments.initialize(paymentCode, mobile, 100)`.
 */
export async function initiateActivation(
  phoneRaw: string
): Promise<ActivationState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Not signed in.' };

  const phone = normalizeKenyanPhone(phoneRaw);
  if (!phone) {
    return {
      error:
        'Please enter a valid Kenyan phone number (e.g. 0712345678 or 254712345678).',
    };
  }

  // Verify the user is at the right stage to pay.
  const { data: tutor } = await supabase
    .from('tutors')
    .select('profile_completion_pct, activation_status')
    .eq('profile_id', user.id)
    .maybeSingle();

  if (!tutor || (tutor.profile_completion_pct ?? 0) < 100) {
    return { error: 'Your profile must be 100% complete before activation.' };
  }
  if (tutor.activation_status === 'active') {
    return { error: 'Your account is already active.' };
  }

  const paynecta = getPaynectaClient();
  if (!paynecta) {
    return {
      error:
        'Payment is not yet configured. Please contact support — Paynecta credentials are missing.',
    };
  }

  // Persist a pending payment row first so we have a stable reference.
  const reference = `cw_${user.id.slice(0, 8)}_${Date.now()}`;
  const { error: payInsertErr } = await supabase
    .from('activation_payments')
    .insert({
      profile_id: user.id,
      paynecta_reference: reference,
      amount: 100,
      status: 'pending',
      phone,
    });

  if (payInsertErr) {
    return { error: `Could not start payment: ${payInsertErr.message}` };
  }

  // Flip the tutor to awaiting_payment so the UI updates immediately.
  await supabase
    .from('tutors')
    .update({ activation_status: 'awaiting_payment', mpesa_phone: phone })
    .eq('profile_id', user.id);

  try {
    const response = await paynecta.payments.initialize(
      process.env.PAYNECTA_PAYMENT_CODE!,
      phone,
      100
    );
    // Paynecta returns the merchant/checkout request IDs alongside our reference.
    if (response && typeof response === 'object') {
      await supabase
        .from('activation_payments')
        .update({
          merchant_request_id:
            response.merchant_request_id ?? response.MerchantRequestID ?? null,
          checkout_request_id:
            response.checkout_request_id ?? response.CheckoutRequestID ?? null,
        })
        .eq('paynecta_reference', reference);
    }
    return { reference };
  } catch (err) {
    await supabase
      .from('activation_payments')
      .update({ status: 'failed' })
      .eq('paynecta_reference', reference);
    return {
      error:
        err instanceof Error
          ? `Could not reach Paynecta: ${err.message}`
          : 'Could not reach Paynecta. Please try again.',
    };
  }
}

/**
 * Poll the status of a pending activation. Returns whether the payment has
 * completed, failed, or is still pending. The webhook handler at
 * /api/paynecta/webhook is the source of truth — this is a polling fallback.
 */
export async function checkActivationStatus(
  reference: string
): Promise<ActivationStatusResult> {
  const supabase = await createClient();
  const { data: row } = await supabase
    .from('activation_payments')
    .select('status, mpesa_receipt')
    .eq('paynecta_reference', reference)
    .maybeSingle();

  if (!row) {
    return { status: 'failed', reason: 'Payment record not found.' };
  }

  if (row.status === 'completed') {
    // Make sure the tutor row is also flipped (in case the webhook hasn't
    // processed yet).
    const { data: pay } = await supabase
      .from('activation_payments')
      .select('profile_id')
      .eq('paynecta_reference', reference)
      .maybeSingle();
    if (pay?.profile_id) {
      await supabase
        .from('tutors')
        .update({
          activation_status: 'active',
          activated_at: new Date().toISOString(),
        })
        .eq('profile_id', pay.profile_id);
    }
    return { status: 'completed', mpesaReceipt: row.mpesa_receipt ?? undefined };
  }

  if (row.status === 'failed') {
    return { status: 'failed', reason: 'Payment failed.' };
  }

  // Optional: also poll Paynecta directly for fresher status.
  const paynecta = getPaynectaClient();
  if (paynecta) {
    try {
      const response = await paynecta.payments.queryStatus(reference);
      if (response?.status === 'completed') {
        await supabase
          .from('activation_payments')
          .update({
            status: 'completed',
            mpesa_receipt: response.mpesa_receipt ?? null,
            completed_at: new Date().toISOString(),
          })
          .eq('paynecta_reference', reference);
        return { status: 'completed' };
      }
      if (response?.status === 'failed') {
        await supabase
          .from('activation_payments')
          .update({ status: 'failed' })
          .eq('paynecta_reference', reference);
        return { status: 'failed', reason: response.failure_reason ?? 'Failed' };
      }
    } catch {
      // swallow — webhook will eventually settle the status
    }
  }

  return { status: 'pending' };
}
