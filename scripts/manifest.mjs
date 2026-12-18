// Builds the deployment manifest that serves .output/public from Amplify's
// static origin and sends everything else to the Nitro server.
//
// "fallback" and "split" start with /assets/: Vite emits content-hashed file names
// there, so they get a one-year immutable Cache-Control. Amplify's static
// origin sends `no-cache` unless the route sets cacheControl.
//
// variant "fallback": a catch-all that looks for a static file first and runs
//   the compute when none exists for the path.
// variant "split": every path outside /assets/ goes straight to compute.
// variant "nitro": every path, /assets/ included, goes to compute. This is
//   the earlier all-Nitro setup, kept for comparison.
const IMMUTABLE = 'public, max-age=31536000, immutable';

export function buildManifest({ compute, computeName, variant }) {
  const toCompute = { kind: 'compute', computeName };
  const manifest = (routes) => ({ version: 1, routes, compute, staticAssets: 'static' });
  if (variant === 'nitro') return manifest([{ source: '^/.*$', target: toCompute }]);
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
      throw new Error(`unknown variant: ${variant} (expected "fallback", "split" or "nitro")`);
  }
  return manifest([assets, catchAll]);
}
