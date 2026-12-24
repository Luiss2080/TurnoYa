const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// expo-sqlite en el navegador usa SQLite compilado a WebAssembly (wa-sqlite):
// Metro tiene que empaquetar el .wasm como recurso.
if (!config.resolver.assetExts.includes('wasm')) {
  config.resolver.assetExts.push('wasm');
}

// SQLite en la web necesita SharedArrayBuffer, que el navegador solo habilita con
// aislamiento de origen (COOP/COEP). Esto cubre el servidor de desarrollo; un
// hosting de producción tiene que mandar las mismas cabeceras.
const enhanceMiddleware = config.server.enhanceMiddleware;
config.server.enhanceMiddleware = (middleware, metroServer) => {
  const conCabeceras = enhanceMiddleware ? enhanceMiddleware(middleware, metroServer) : middleware;
  return (req, res, next) => {
    res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    return conCabeceras(req, res, next);
  };
};

// NativeWind compila global.css (Tailwind) para web y teléfono; las cabeceras de arriba se conservan.
module.exports = withNativeWind(config, { input: './global.css' });
