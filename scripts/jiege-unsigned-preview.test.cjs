'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { configureUnsignedMacPreview } = require('./jiege-unsigned-preview.cjs');
const signed = () => ({ afterSign: 'scripts/notarize.js', mac: { notarize: false }, afterPack: 'scripts/after-pack.cjs' });
const preview = { JIEGE_UNSIGNED_MAC_PREVIEW: '1', CSC_IDENTITY_AUTO_DISCOVERY: 'false' };

test('only the explicit unsigned preview omits the signed-only hook', () => {
  const config = signed();
  assert.equal(configureUnsignedMacPreview(config, preview), true);
  assert.equal(config.afterSign, undefined);
  assert.equal(config.afterPack, signed().afterPack);
  const defaultConfig = signed();
  assert.equal(configureUnsignedMacPreview(defaultConfig, {}), false);
  assert.deepEqual(defaultConfig, signed());
});

test('rejects signing credentials, implicit signing, and unexpected hook configuration', () => {
  for (const env of [
    { ...preview, CSC_LINK: 'not-a-real-certificate' },
    { ...preview, APPLE_API_KEY_ID: 'not-a-real-key-id' },
    { JIEGE_UNSIGNED_MAC_PREVIEW: '1' },
  ]) assert.throws(() => configureUnsignedMacPreview(signed(), env));
  assert.throws(() => configureUnsignedMacPreview({ ...signed(), afterSign: 'other.cjs' }, preview));
});
