// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  // The native MongoDB Atlas driver needs a Node.js server runtime. Deploy this
  // backend to a Node-compatible target (for example Railway, Render, Fly, or Vercel Node functions), not an Edge-only runtime.
  nitro: { preset: "node-server" },
  tanstackStart: {
    // Keep each page in its own client chunk so a navigation doesn't load
    // every route and its UI at once. Intent preloading warms the chunk as
    // soon as a user points at a link.
    router: { autoCodeSplitting: true },
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
