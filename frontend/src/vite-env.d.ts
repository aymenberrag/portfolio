/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Public by design — VITE_ prefixed vars are inlined into the client
  // bundle and must never hold secrets. See src/lib/api.ts.
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
