/**
 * Mocks aggregate — one-call setup for prototype harness consumers.
 *
 * Usage in a harness's `src/main.tsx`:
 *
 * ```typescript
 * import { installMocks } from '@spaarke-prototype/_infra/mocks';
 * import { createSeed } from '@spaarke-prototype/_infra/seed';
 *
 * installMocks({
 *   seed: createSeed('smart-todo-default'),
 *   verbose: true,
 *   broadcast: true,
 * });
 *
 * // Now mount your React app — production components see fake Xrm + auth.
 * ```
 */

import { installXrmMock, type SeedStore, type XrmMockOptions } from "./xrm";
import { installAuthMock, type AuthMockOptions } from "./auth";
import { installBroadcastLogger } from "./broadcast";

export interface InstallMocksOptions {
  /** Seed store for Xrm.WebApi. If omitted, an empty store is used. */
  seed?: SeedStore;
  /** Verbose console logging for Xrm + auth. */
  verbose?: boolean;
  /** Pass-through Xrm options (clientUrl, userId, etc.). */
  xrm?: Partial<XrmMockOptions>;
  /** Pass-through auth options (user, routes). */
  auth?: AuthMockOptions;
  /** If true, install the BroadcastChannel logging wrapper. */
  broadcast?: boolean;
  /**
   * UAT 2026-06-19 — when set, persist mock store mutations to
   * localStorage[persistKey]. Hydrates from localStorage on install
   * (overrides the passed seed). Lets pin moves, drag-drop, and
   * createRecord survive harness refreshes. Recommended for harnesses
   * that want production-like persistence behavior.
   */
  persistKey?: string;
}

export function installMocks(options?: InstallMocksOptions): void {
  const verbose = options?.verbose ?? false;
  installXrmMock(options?.seed ?? { records: {} }, {
    verbose,
    persistKey: options?.persistKey,
    ...options?.xrm,
  });
  installAuthMock({ verbose, ...options?.auth });
  if (options?.broadcast) {
    installBroadcastLogger();
  }
}

export { installXrmMock, type SeedStore, type XrmMockOptions } from "./xrm";
export {
  installAuthMock,
  authenticatedFetch,
  useAuth,
  resolveRuntimeConfig,
  initAuth,
  type AuthMockOptions,
  type RouteHandler,
} from "./auth";
export { installBroadcastLogger, uninstallBroadcastLogger } from "./broadcast";
export { MockDataverseClient, type MockDataverseClientOptions } from "./dataverseClient";
export {
  makePcfContext,
  makeDatasetParameter,
  type MakePcfContextOpts,
  type PcfParameterBag,
  type MakeDatasetParameterOpts,
  type DatasetColumn,
} from "./pcfContext";
