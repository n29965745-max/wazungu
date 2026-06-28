/**
 * Paynecta API client.
 *
 * https://paynecta.co.ke/docs — REST API at:
 *   - Production: https://paynecta.co.ke/api/v1
 *   - Sandbox:    https://sandbox.paynecta.co.ke/api/v1
 *
 * Auth is a single API key + the account email, both sent on every request.
 *
 * Endpoints used by the activation flow:
 *   POST /payments/initialize   — STK push
 *   GET  /payments/status/:ref — poll status
 *   POST /webhook               — async confirmations (handled in /api/paynecta/webhook)
 *
 * This module is intentionally tiny — no SDK dependency, no extra runtime
 * weight. It will be replaced once Paynecta creds arrive and we can verify
 * the real response shapes.
 */

export interface PaynectaPaymentInitResponse {
  reference: string;
  merchant_request_id?: string;
  checkout_request_id?: string;
  status?: 'pending' | 'completed' | 'failed';
  [k: string]: unknown;
}

export interface PaynectaPaymentStatusResponse {
  reference: string;
  status: 'pending' | 'completed' | 'failed';
  amount?: number;
  phone?: string;
  mpesa_receipt?: string;
  failure_reason?: string;
  [k: string]: unknown;
}

interface PaynectaClient {
  payments: {
    initialize(
      paymentCode: string,
      mobile: string,
      amount: number
    ): Promise<PaynectaPaymentInitResponse>;
    queryStatus(reference: string): Promise<PaynectaPaymentStatusResponse>;
  };
}

function getBaseUrl(): string {
  return (
    process.env.PAYNECTA_BASE_URL?.replace(/\/+$/, '') ||
    'https://sandbox.paynecta.co.ke/api/v1'
  );
}

async function paynectaFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const apiKey = process.env.PAYNECTA_API_KEY;
  const email = process.env.PAYNECTA_EMAIL;
  if (!apiKey || !email) {
    throw new Error(
      'Paynecta is not configured. Set PAYNECTA_API_KEY and PAYNECTA_EMAIL in .env.local.'
    );
  }
  const res = await fetch(`${getBaseUrl()}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-API-Key': apiKey,
      'X-Email': email,
      ...(init.headers ?? {}),
    },
    cache: 'no-store',
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(
      `Paynecta ${res.status}: ${body.slice(0, 200) || res.statusText}`
    );
  }
  return (await res.json()) as T;
}

/**
 * Returns null when Paynecta creds are not configured. Callers should treat
 * this as "feature unavailable" rather than a hard error so the rest of the
 * app keeps working in dev.
 */
export function getPaynectaClient(): PaynectaClient | null {
  if (!process.env.PAYNECTA_API_KEY || !process.env.PAYNECTA_EMAIL) {
    return null;
  }
  return {
    payments: {
      async initialize(paymentCode, mobile, amount) {
        return paynectaFetch<PaynectaPaymentInitResponse>('/payments/initialize', {
          method: 'POST',
          body: JSON.stringify({
            payment_code: paymentCode,
            mobile,
            amount,
          }),
        });
      },
      async queryStatus(reference) {
        return paynectaFetch<PaynectaPaymentStatusResponse>(
          `/payments/status/${encodeURIComponent(reference)}`
        );
      },
    },
  };
}
