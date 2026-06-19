/**
 * @spaarke/auth mock for prototype dev.
 *
 * Production code uses `authenticatedFetch` + `useAuth` from `@spaarke/auth`.
 * Both call out to MSAL → BFF API in real environments. The prototype has
 * neither MSAL nor a BFF, so this mock returns predictable fake responses.
 *
 * # Surface implemented
 *
 * - `installAuthMock(options)` — replaces `@spaarke/auth`'s exports via
 *   a module-level shim. The Vite alias for `@spaarke/auth` must point
 *   to this file (see _infra/vite.shared-libs.ts).
 *
 * # NOT implemented
 *
 * - Real token acquisition; all responses return `{ ok: true, data: <fake> }`
 * - 401 retry / token refresh
 * - OBO flows
 * - Tenant resolution
 *
 * Override per-test by providing `options.routes` — a map of URL-prefix → handler.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

export interface RouteHandler {
  (req: { method: string; url: string; body?: any }): Promise<any> | any;
}

export interface AuthMockOptions {
  /** Fake user payload returned by `useAuth().user`. */
  user?: {
    id: string;
    name: string;
    email: string;
    tenantId: string;
  };
  /**
   * Per-route overrides for `authenticatedFetch`. Keys are URL prefixes
   * (matched left-to-right); values return the JSON body.
   *
   * Default route handler returns `{}` for any unmatched URL.
   */
  routes?: Record<string, RouteHandler>;
  /** Log every authenticatedFetch call to console. */
  verbose?: boolean;
}

const DEFAULT_USER = {
  id: "00000000-0000-0000-0000-000000000001",
  name: "Prototype User",
  email: "prototype.user@spaarke-prototype.local",
  tenantId: "00000000-0000-0000-0000-000000000aaa",
};

let _opts: Required<AuthMockOptions> = {
  user: DEFAULT_USER,
  routes: {},
  verbose: false,
};

export function installAuthMock(options?: AuthMockOptions): void {
  _opts = {
    user: options?.user ?? DEFAULT_USER,
    routes: options?.routes ?? {},
    verbose: options?.verbose ?? false,
  };
}

// ── Mock exports (consumed via Vite alias for @spaarke/auth) ─────────────────

export async function authenticatedFetch(
  url: string,
  init?: RequestInit,
): Promise<Response> {
  const method = init?.method ?? "GET";
  let body: any = undefined;
  if (init?.body) {
    try {
      body = typeof init.body === "string" ? JSON.parse(init.body) : init.body;
    } catch {
      body = init.body;
    }
  }

  if (_opts.verbose) {
    // eslint-disable-next-line no-console
    console.log(`[auth-mock] authenticatedFetch ${method} ${url}`, body);
  }

  // Match routes by longest-prefix
  const matched = Object.keys(_opts.routes)
    .filter((prefix) => url.startsWith(prefix))
    .sort((a, b) => b.length - a.length)[0];

  let responseBody: any = {};
  if (matched) {
    try {
      responseBody = await _opts.routes[matched]({ method, url, body });
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(`[auth-mock] route handler for ${matched} threw`, err);
      return new Response(JSON.stringify({ error: String(err) }), {
        status: 500,
        headers: { "content-type": "application/json" },
      });
    }
  }

  return new Response(JSON.stringify(responseBody), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

export function useAuth(): {
  user: typeof DEFAULT_USER;
  getAccessToken: () => Promise<string>;
  signOut: () => Promise<void>;
} {
  return {
    user: _opts.user,
    getAccessToken: async () => "prototype-mock-access-token",
    signOut: async () => {
      // eslint-disable-next-line no-console
      console.log("[auth-mock] signOut called");
    },
  };
}

/** No-op resolveRuntimeConfig (production reads env JSON; prototype skips). */
export async function resolveRuntimeConfig(): Promise<{
  bffBaseUrl: string;
  bffApiScope: string;
  clientId: string;
}> {
  return {
    bffBaseUrl: "https://prototype-mock.bff.local",
    bffApiScope: "api://prototype-mock/SDAP.Access",
    clientId: "00000000-0000-0000-0000-000000000bbb",
  };
}

/** No-op initAuth (production bootstraps MSAL; prototype skips). */
export async function initAuth(_config: any): Promise<void> {
  if (_opts.verbose) {
    // eslint-disable-next-line no-console
    console.log("[auth-mock] initAuth (no-op)");
  }
}
