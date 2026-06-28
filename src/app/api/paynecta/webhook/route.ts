import { NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/admin';

/**
 * Paynecta webhook handler.
 *
 * Paynecta POSTs transaction events here once an STK push settles.
 * We verify the reference against our activation_payments table, mark it
 * completed/failed, and flip the tutor's activation_status to 'active' on
 * success.
 *
 * This endpoint is called by Paynecta (no user session), so it MUST use the
 * service-role client to bypass RLS — it updates rows owned by the tutor
 * who paid, not the actor making the request. The service role key stays
 * in `SUPABASE_SERVICE_ROLE_KEY` (server-only env).
 *
 * The webhook URL (e.g. https://yourdomain.com/api/paynecta/webhook) needs
 * to be registered in the Paynecta dashboard before going live.
 */
export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  }

  // Paynecta's exact payload shape will be confirmed once creds are wired.
  // We accept a permissive shape and read whatever fields are present.
  const p = (payload ?? {}) as Record<string, unknown>;
  const reference =
    (p.reference as string | undefined) ??
    (p.paynecta_reference as string | undefined) ??
    (p.CheckoutRequestID as string | undefined);
  const status = (
    (p.status as string | undefined) ??
    (p.transaction_status as string | undefined) ??
    ''
  ).toLowerCase();
  const mpesaReceipt =
    (p.mpesa_receipt as string | undefined) ??
    (p.MpesaReceiptNumber as string | undefined) ??
    (p.receipt as string | undefined);
  const failureReason =
    (p.failure_reason as string | undefined) ??
    (p.ResultDesc as string | undefined);

  if (!reference) {
    return NextResponse.json(
      { ok: false, error: 'Missing reference' },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();

  // Map Paynecta status to our internal status.
  let internalStatus: 'pending' | 'completed' | 'failed' = 'pending';
  if (status === 'completed' || status === 'success' || status === 'paid') {
    internalStatus = 'completed';
  } else if (
    status === 'failed' ||
    status === 'cancelled' ||
    status === 'canceled'
  ) {
    internalStatus = 'failed';
  } else {
    // Unknown status — leave pending, Paynecta will retry.
    return NextResponse.json({ ok: true, ignored: true });
  }

  const { data: payment } = await supabase
    .from('activation_payments')
    .select('profile_id, status')
    .eq('paynecta_reference', reference)
    .maybeSingle();

  if (!payment) {
    return NextResponse.json(
      { ok: false, error: 'Unknown reference' },
      { status: 404 }
    );
  }

  // Idempotent — if already completed, don't re-process.
  if (payment.status === 'completed') {
    return NextResponse.json({ ok: true, already: true });
  }

  await supabase
    .from('activation_payments')
    .update({
      status: internalStatus,
      mpesa_receipt: mpesaReceipt ?? null,
      completed_at:
        internalStatus === 'completed' ? new Date().toISOString() : null,
    })
    .eq('paynecta_reference', reference);

  if (internalStatus === 'completed') {
    await supabase
      .from('tutors')
      .update({
        activation_status: 'active',
        activated_at: new Date().toISOString(),
      })
      .eq('profile_id', payment.profile_id);
    // The Postgres trigger on activation_status (migration 00005 + 00008)
    // calls the Supabase Edge Function that sends the activation email.
  } else if (internalStatus === 'failed') {
    await supabase
      .from('tutors')
      .update({ activation_status: 'profile_incomplete' })
      .eq('profile_id', payment.profile_id);
  }

  return NextResponse.json({
    ok: true,
    status: internalStatus,
    failure_reason: failureReason ?? null,
  });
}
