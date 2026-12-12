import { expect, test } from 'vitest';
import { getJiegeTokenRoute, prepareJiegeTokenProviders } from '../../../shared/jiegeTokenGateway';
import { buildDshProvidersPayload } from './dshProviderSync';

test('adding the GPT preset preserves existing providers including a user-owned custom slot', () => {
  const other = {
    openai: { enabled: true, baseUrl: 'https://api.openai.com/v1', apiKey: 'synthetic-openai-key', models: [{ id: 'gpt-5' }] },
    custom_29: { enabled: false, baseUrl: 'http://localhost:11434/v1', displayName: 'My other model', apiKey: '', models: [{ id: 'demo-local' }] },
  };
  const added = prepareJiegeTokenProviders(other, '  synthetic-gateway-key  ')!;
  expect(added.slot).toBe('custom_28');
  expect(added.providers.openai).toEqual(other.openai);
  expect(added.providers.custom_29).toEqual(other.custom_29);
  const { providers } = buildDshProvidersPayload({ providers: added.providers });
  expect(providers.find(provider => provider.id === added.slot)).toMatchObject({
    id: 'custom_28',
    baseURL: 'https://token.minapp.xin/v1',
    api: 'openai-completions',
    apiKey: 'synthetic-gateway-key',
    models: [{ id: 'gpt', name: 'GPT' }],
  });
  expect(providers.some(provider => provider.id === 'openai')).toBe(true);
});

test('removal disables only the owned preset and does not allocate a second slot', () => {
  const other = { openai: { baseUrl: 'https://api.openai.com/v1', apiKey: 'synthetic-openai-key' } };
  const added = prepareJiegeTokenProviders(other, 'synthetic-gateway-key')!;
  const removed = prepareJiegeTokenProviders(added.providers, '')!;
  expect(getJiegeTokenRoute(removed.providers)?.[0]).toBe(added.slot);
  expect(getJiegeTokenRoute(removed.providers)?.[1].apiKey).toBe('');
  expect(removed.providers.openai).toEqual(other.openai);
  expect(prepareJiegeTokenProviders(
    Object.fromEntries(Array.from({ length: 30 }, (_, i) => ['custom_' + i, other.openai])),
    'synthetic-gateway-key',
  )).toBeNull();
});

test('does not claim a manually configured provider with the same name and URL', () => {
  const manual = {
    enabled: true,
    displayName: 'Token 供销社',
    baseUrl: 'https://token.minapp.xin/v1',
    apiKey: 'synthetic-manual-key',
    openaiApiMode: 'responses' as const,
    models: [{ id: 'manual-route', name: 'Manual route' }],
  };
  const saved = { custom_4: manual };
  // Matching labels and URLs are not ownership. Do not offer removal of the manual key.
  expect(getJiegeTokenRoute(saved)).toBeUndefined();
  expect(prepareJiegeTokenProviders(saved, '')).toBeNull();
  const added = prepareJiegeTokenProviders(saved, 'synthetic-shortcut-key', { custom_29: { draft: true } })!;
  expect(added.slot).toBe('custom_28');
  expect(added.providers.custom_4).toEqual(manual);
  const reloaded = JSON.parse(JSON.stringify(added.providers)) as typeof added.providers;
  const removed = prepareJiegeTokenProviders(reloaded, '')!;
  expect(removed.providers.custom_4).toEqual(manual);
  expect(getJiegeTokenRoute(removed.providers)?.[1].apiKey).toBe('');
});
