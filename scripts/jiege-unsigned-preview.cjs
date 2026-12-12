'use strict';

// Internal Mac preview only. The normal signed build keeps every signing verification hook.
function configureUnsignedMacPreview(config, env = process.env) {
  if (env.JIEGE_UNSIGNED_MAC_PREVIEW !== '1') return false;
  const credentialSet = Object.keys(env).some(key => (
    (key.startsWith('APPLE_') || (key.startsWith('CSC_') && key !== 'CSC_IDENTITY_AUTO_DISCOVERY'))
    && String(env[key] ?? '').trim()
  ));
  if (env.CSC_IDENTITY_AUTO_DISCOVERY !== 'false' || credentialSet) {
    throw new Error('Unsigned JieGe preview requires automatic signing off and no signing credentials.');
  }
  if (config.afterSign !== 'scripts/notarize.js' || config.mac?.notarize !== false) {
    throw new Error('Unsigned JieGe preview found an unexpected signed-build hook configuration.');
  }
  delete config.afterSign;
  return true;
}

module.exports = { configureUnsignedMacPreview };
