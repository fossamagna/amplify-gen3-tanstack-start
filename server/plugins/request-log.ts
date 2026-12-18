import { definePlugin } from 'nitro';

// Logs every request that reaches the Nitro server, before Nitro serves a
// public asset or hands off to TanStack Start. On Amplify these lines show up
// in the runtime log, so a path missing from it was answered by the static
// origin without running the compute.
export default definePlugin((nitroApp) => {
  nitroApp.hooks.hook('request', (event) => {
    const url = new URL(event.req.url);
    console.log(`[request] ${event.req.method} ${url.pathname}${url.search}`);
  });
});
