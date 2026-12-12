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
