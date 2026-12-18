# amplify-gen3-tanstack-start

English | [日本語](README.ja.md)

A minimal sample that deploys a [TanStack Start](https://tanstack.com/start) SSR app to the new AWS Amplify (Amplify Gen 3, `aws amplifygen3`).

## How it works

- TanStack Start + Vite. Production builds add Nitro (`preset: 'node-server'`) to generate `.output/server/index.mjs` (see `vite.config.ts`).
- The loader in `src/routes/index.tsx` calls a server function and shows the render time, the Node.js version, and whether the app is running on Lambda.
- `scripts/build-amplify.mjs` turns the Nitro output into an Amplify artifact in `.amplify/`. Static files (`.output/public`) go to Amplify's static origin, and the Nitro server is packaged as compute with `contributeServer` from `@aws-amplifygen3/adapter-nodejs`.
- `scripts/manifest.mjs` writes the routes in `deployment-manifest.json`. Routes are matched top to bottom:

| Route | Target | Notes |
| --- | --- | --- |
| `^/assets/.*$` | static | `Cache-Control: public, max-age=31536000, immutable` (Vite hashes these file names) |
| `^/.*$` | static, falling back to compute | A static file is returned if one exists for the path; otherwise Nitro renders the page |

Without the `cacheControl` on the `/assets/` route, Amplify's static origin answers with `Cache-Control: no-cache`.

Three more layouts are available for comparison (`npm run build:amplify -- --variant <name>`):

- `--variant split`: `/assets/` to static, every other path straight to compute.
- `--variant nitro`: every path to compute, `/assets/` included. This is the earlier all-Nitro setup.
- `--variant headers`: the default layout with an `x-static-edge` response header on the catch-all route. This is the route shape the Nuxt adapter emits for a `/**` headers route rule.

`server/plugins/request-log.ts` is a Nitro runtime plugin that logs `[request] METHOD path?query` for every request that reaches the server. On Amplify these lines appear in the runtime log (`aws amplifygen3 logs get`), so a path that gets a cache miss (`x-amplify-cache: Miss`) and still does not show up in the log was answered by the static origin without running the compute.

```jsonc
"deploy": {
  "install": "npm ci",
  "build": "npm run build && npm run build:amplify",
  "output_directory": ".amplify"
}
```

## Usage

Prerequisites: Node.js 24 or later, the latest AWS CLI v2 (which includes `aws amplifygen3`), and AWS credentials that you have signed in with.

```sh
npm ci
npm run dev                      # Local development
npm run build && npm start       # Run the Nitro Node.js server locally
npm run build:amplify            # Build .amplify/ (after npm run build)
npm run emulate                  # Serve .amplify/ with the local hosting emulator on :8085
npm test                         # Unit tests for the manifest routes
aws amplifygen3 deploy           # Deploy to the preview environment
npm run check:ssr -- <URL>       # Check SSR and asset delivery
```

When you no longer need the app, delete it with `aws amplifygen3 app delete --app amplify-gen3-tanstack-start --yes`.
