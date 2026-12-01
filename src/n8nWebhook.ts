const DEFAULT_N8N_WEBHOOK =
  'https://venomsai.app.n8n.cloud/webhook-test/d796cf99-7a34-4d10-b2cd-82fbdc589600';

/** Client brief POST target; override with VITE_N8N_WEBHOOK_URL in `.env` if needed. */
export const N8N_BRIEF_WEBHOOK_URL =
  (import.meta.env.VITE_N8N_WEBHOOK_URL as string | undefined)?.trim() || DEFAULT_N8N_WEBHOOK;
