import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateHostingManifest } from '@aws-amplifygen3/deployment-manifest';
import { buildManifest } from './manifest.mjs';

const IMMUTABLE = 'public, max-age=31536000, immutable';

const compute = {
  default: { runtime: 'NodeJs-24.x', directory: 'compute/default', entrypoint: 'index.js' },
};

test('fallback: immutable /assets/, then static-first catch-all with compute on miss', () => {
  const manifest = buildManifest({ compute, computeName: 'default', variant: 'fallback' });
  assert.deepEqual(manifest.routes, [
    { source: '^/assets/.*$', target: { kind: 'static', cacheControl: IMMUTABLE } },
    {
      source: '^/.*$',
      target: { kind: 'static' },
      fallback: { kind: 'compute', computeName: 'default' },
    },
  ]);
  assert.equal(manifest.version, 1);
  assert.equal(manifest.staticAssets, 'static');
  assert.deepEqual(manifest.compute, compute);
  validateHostingManifest(manifest);
});

test('split: /assets/ to static, everything else to compute', () => {
  const manifest = buildManifest({ compute, computeName: 'default', variant: 'split' });
  assert.deepEqual(manifest.routes, [
    { source: '^/assets/.*$', target: { kind: 'static', cacheControl: IMMUTABLE } },
    { source: '^/.*$', target: { kind: 'compute', computeName: 'default' } },
  ]);
  validateHostingManifest(manifest);
});

test('nitro: every path to compute (the previous all-Nitro setup, for comparison)', () => {
  const manifest = buildManifest({ compute, computeName: 'default', variant: 'nitro' });
  assert.deepEqual(manifest.routes, [
    { source: '^/.*$', target: { kind: 'compute', computeName: 'default' } },
  ]);
  validateHostingManifest(manifest);
});

test('headers: fallback catch-all with response headers (the shape Nuxt emits for a /** headers rule)', () => {
  const manifest = buildManifest({ compute, computeName: 'default', variant: 'headers' });
  assert.deepEqual(manifest.routes, [
    { source: '^/assets/.*$', target: { kind: 'static', cacheControl: IMMUTABLE } },
    {
      source: '^/.*$',
      target: { kind: 'static' },
      headers: { 'x-static-edge': 'catch-all' },
      fallback: { kind: 'compute', computeName: 'default' },
    },
  ]);
  validateHostingManifest(manifest);
});

test('unknown variant throws', () => {
  assert.throws(() => buildManifest({ compute, computeName: 'default', variant: 'nope' }));
});
