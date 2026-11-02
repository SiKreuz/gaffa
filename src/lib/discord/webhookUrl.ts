export const webhookUrlPattern =
  /^https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/u;

export function maskWebhookUrl(url: string): string {
  return url.replace(/[^/]+$/u, "••••••••");
}
