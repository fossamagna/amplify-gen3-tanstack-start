// Usage: node scripts/build-amplify.mjs [--variant fallback|split]
// Turns the Nitro build output (.output/) into an Amplify artifact (.amplify/):
//   static/             <- .output/public, served by Amplify's static origin
//   compute/default/    <- .output/server, packaged by adapter-nodejs
//   deployment-manifest.json
import { cp, mkdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { contributeServer } from '@aws-amplifygen3/adapter-nodejs';
import { validateHostingManifest } from '@aws-amplifygen3/deployment-manifest';
import { buildManifest } from './manifest.mjs';

const { values } = parseArgs({ options: { variant: { type: 'string', default: 'fallback' } } });

if (!['fallback', 'headers', 'split', 'nitro'].includes(values.variant)) {
  console.error(`Unknown --variant "${values.variant}". Use fallback, headers, split or nitro.`);
  process.exit(1);
}

const root = process.cwd();
const nitroOutput = path.join(root, '.output');
const outputDir = path.join(root, '.amplify');

try {
  await stat(path.join(nitroOutput, 'server', 'index.mjs'));
} catch {
  console.error('.output/server/index.mjs not found. Run `npm run build` first.');
  process.exit(1);
}

await rm(outputDir, { recursive: true, force: true });
await mkdir(outputDir);
await cp(path.join(nitroOutput, 'public'), path.join(outputDir, 'static'), { recursive: true });

// Package only the Nitro server bundle (.output), the same input as
// `adapter-nodejs build .output --entrypoint server/index.mjs --no-trace`.
// We drop contribution.routes: it claims "/" for the server, which would hide
// the static files. buildManifest writes the routes instead.
const contribution = await contributeServer({
  projectRoot: nitroOutput,
  outputDir,
  servers: { default: { entrypoint: 'server/index.mjs' } },
  framework: null,
  trace: false,
});

const manifest = buildManifest({
  compute: contribution.compute,
  computeName: 'default',
  variant: values.variant,
});
validateHostingManifest(manifest);
await writeFile(
  path.join(outputDir, 'deployment-manifest.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
);
console.log(`Wrote .amplify/ (variant: ${values.variant})`);
