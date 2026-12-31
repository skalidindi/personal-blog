declare module "cloudflare:workers" {
  export const env: {
    SITE_EVENTS: Parameters<typeof import("./events.server").recordEvent>[1];
  };
}
