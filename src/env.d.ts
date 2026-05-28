/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />
/// <reference types="@cloudflare/workers-types" />

declare module "cloudflare:workers" {
  export const env: import("./lib/types").AppEnv;
}

declare global {
  interface Env extends import("./lib/types").AppEnv {}
}

export {};
