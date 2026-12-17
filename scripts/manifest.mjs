// Builds the deployment manifest that serves .output/public from Amplify's
// static origin and sends everything else to the Nitro server.
//
// Both variants start with /assets/: Vite emits content-hashed file names
// there, so they get a one-year immutable Cache-Control. Amplify's static
// origin sends `no-cache` unless the route sets cacheControl.
//
// variant "fallback": a catch-all that looks for a static file first and runs
//   the compute when none exists for the path.
// variant "split": every path outside /assets/ goes straight to compute.
const IMMUTABLE = 'public, max-age=31536000, immutable';

export function buildManifest({ compute, computeName, variant }) {
  const toCompute = { kind: 'compute', computeName };
  const assets = { source: '^/assets/.*$', target: { kind: 'static', cacheControl: IMMUTABLE } };
  let catchAll;
  switch (variant) {
    case 'fallback':
      catchAll = { source: '^/.*$', target: { kind: 'static' }, fallback: toCompute };
      break;
    case 'split':
      catchAll = { source: '^/.*$', target: toCompute };
      break;
    default:
      throw new Error(`unknown variant: ${variant} (expected "fallback" or "split")`);
  }
  return { version: 1, routes: [assets, catchAll], compute, staticAssets: 'static' };
}
