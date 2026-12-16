// Builds the deployment manifest that serves .output/public from Amplify's
// static origin and sends everything else to the Nitro server.
//
// variant "fallback": one catch-all route. Amplify looks for a static file
//   first and runs the compute when none exists for the path.
// variant "split": /assets/ goes to static, every other path to compute.
export function buildManifest({ compute, computeName, variant }) {
  const toCompute = { kind: 'compute', computeName };
  let routes;
  switch (variant) {
    case 'fallback':
      routes = [{ source: '^/.*$', target: { kind: 'static' }, fallback: toCompute }];
      break;
    case 'split':
      routes = [
        { source: '^/assets/.*$', target: { kind: 'static' } },
        { source: '^/.*$', target: toCompute },
      ];
      break;
    default:
      throw new Error(`unknown variant: ${variant} (expected "fallback" or "split")`);
  }
  return { version: 1, routes, compute, staticAssets: 'static' };
}
