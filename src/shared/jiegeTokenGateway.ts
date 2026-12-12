export const JIEGE_TOKEN_BASE_URL = 'https://token.minapp.xin/v1';
export const JIEGE_TOKEN_PROVIDER_NAME = 'Token 供销社';
export const JIEGE_TOKEN_MODEL = { id: 'gpt', name: 'GPT', supportsImage: false, supportsToolCalling: true };

type GatewayRoute = { baseUrl?: string; displayName?: string; apiKey?: string };

export function normalizeJiegeTokenKey(input: string): string {
  const key = input.trim();
  return key.length <= 512 && !/[^\x21-\x7e]/.test(key) ? key : '';
}

export function getJiegeTokenRoute<T extends GatewayRoute>(providers: Record<string, T>) {
  return Object.entries(providers).find(([id, route]) => (
    /^custom_(?:[0-9]|[12][0-9])$/.test(id)
    && route.baseUrl === JIEGE_TOKEN_BASE_URL && route.displayName === JIEGE_TOKEN_PROVIDER_NAME
  ));
}

export function buildJiegeTokenProvider(key: string) {
  const apiKey = normalizeJiegeTokenKey(key);
  return {
    enabled: Boolean(apiKey),
    apiKey,
    baseUrl: JIEGE_TOKEN_BASE_URL,
    displayName: JIEGE_TOKEN_PROVIDER_NAME,
    authType: 'apikey' as const,
    apiFormat: 'openai' as const,
    openaiApiMode: 'chat-completions' as const,
    models: [JIEGE_TOKEN_MODEL],
  };
}

export function prepareJiegeTokenProviders<T extends GatewayRoute>(saved: Record<string, T>, key: string) {
  const owned = getJiegeTokenRoute(saved);
  const slot = owned?.[0] ?? Array.from({ length: 30 }, (_, i) => 'custom_' + (29 - i))
    .find(id => !Object.prototype.hasOwnProperty.call(saved, id));
  if (!slot) return null;
  return { slot, providers: { ...saved, [slot]: buildJiegeTokenProvider(key) } };
}
