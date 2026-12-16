import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateHostingManifest } from '@aws-amplifygen3/deployment-manifest';
import { buildManifest } from './manifest.mjs';

const compute = {
  default: { runtime: 'NodeJs-24.x', directory: 'compute/default', entrypoint: 'index.js' },
};

test('fallback: one catch-all route, static first, compute on miss', () => {
  const manifest = buildManifest({ compute, computeName: 'default', variant: 'fallback' });
  assert.deepEqual(manifest.routes, [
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
    { source: '^/assets/.*$', target: { kind: 'static' } },
    { source: '^/.*$', target: { kind: 'compute', computeName: 'default' } },
  ]);
  validateHostingManifest(manifest);
});

test('unknown variant throws', () => {
  assert.throws(() => buildManifest({ compute, computeName: 'default', variant: 'nope' }));
});
