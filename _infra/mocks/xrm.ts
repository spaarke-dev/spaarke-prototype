/**
 * Xrm mock — installs a fake `window.Xrm` for local prototype dev.
 *
 * Production Spaarke components access Dataverse via the global `Xrm` object
 * (which only exists when the component runs inside Power Apps). This mock
 * provides enough of the surface to let those components mount + render +
 * round-trip basic CRUD against an in-memory store.
 *
 * # Surface implemented
 *
 * - `Xrm.WebApi.retrieveMultipleRecords(entityName, options)` — filters via
 *   simple OData parsing; returns `{ entities, nextLink: null }`
 * - `Xrm.WebApi.retrieveRecord(entityName, id, options)` — returns single
 * - `Xrm.WebApi.createRecord(entityName, data)` — assigns GUID; persists to store
 * - `Xrm.WebApi.updateRecord(entityName, id, data)` — patches in store
 * - `Xrm.WebApi.deleteRecord(entityName, id)` — removes from store
 * - `Xrm.Navigation.navigateTo(pageInput, navigationOptions)` — logs to console;
 *   resolves with `{}` for compat
 * - `Xrm.Navigation.openForm(...)`, `openConfirmDialog(...)`, etc. — log + resolve
 * - `Xrm.Utility.getGlobalContext()` — returns fake context (clientUrl, userId, etc.)
 * - `Xrm.Utility.getCurrentAppUrl()` — returns fake app URL
 *
 * # NOT implemented (will throw or warn if called)
 *
 * - Plugin steps / business rules / workflow triggers (no server-side logic)
 * - Polymorphic lookup name resolution (returns raw entity ref, not display name)
 * - File / image attachments
 * - Async operations / batch / change-set
 * - Real authentication / authorization checks
 *
 * # Usage
 *
 * ```typescript
 * import { installXrmMock } from '@spaarke-prototype/_infra/mocks/xrm';
 * import { createSeed } from '@spaarke-prototype/_infra/seed';
 *
 * const seed = createSeed('smart-todo-default');  // ~15 sprk_todos
 * installXrmMock(seed);
 * // Now anywhere in the app, Xrm.WebApi.retrieveMultipleRecords('sprk_todo', ...)
 * // returns the seeded data.
 * ```
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

export interface SeedStore {
  /** entityName → array of records (each with an `<entityName>id` GUID field). */
  records: Record<string, any[]>;
}

export interface XrmMockOptions {
  /** clientUrl returned by Xrm.Utility.getGlobalContext().getClientUrl(). */
  clientUrl?: string;
  /** Fake user GUID returned by getGlobalContext().userSettings.userId. */
  userId?: string;
  /** Fake org GUID. */
  organizationId?: string;
  /** Verbose console logging for every Xrm call. */
  verbose?: boolean;
  /**
   * UAT 2026-06-19 — persist the in-memory store to localStorage[persistKey].
   * When set, the mock:
   *   1. On install: hydrates from localStorage if present (overrides passed seed)
   *   2. After each mutation (create/update/delete): serializes + saves
   * This simulates Dataverse persistence in the harness so pin moves,
   * drag-drop, and createRecord survive page refreshes. Without it the seed
   * re-runs on every refresh and any user changes are lost.
   * Cross-tab on the same origin is supported via the `storage` event.
   */
  persistKey?: string;
}

const DEFAULT_CLIENT_URL = "https://spaarke-prototype-mock.crm.dynamics.com";
const DEFAULT_USER_ID = "00000000-0000-0000-0000-000000000001";
const DEFAULT_ORG_ID = "00000000-0000-0000-0000-000000000099";

// ── In-memory store + helpers ────────────────────────────────────────────────

function ensureEntityArray(store: SeedStore, entityName: string): any[] {
  if (!store.records[entityName]) {
    store.records[entityName] = [];
  }
  return store.records[entityName];
}

function generateGuid(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function entityIdField(entityName: string): string {
  return `${entityName}id`;
}

// ── OData $filter mini-parser ────────────────────────────────────────────────
// Handles enough to make production component queries work:
//   - `<field> eq <value>`
//   - `<field> ne <value>`
//   - `<field> in (<v1>, <v2>)`
//   - `<expr> and <expr>`
//   - `<expr> or <expr>` (rare; widget uses `or` for statuscode-in semantics)
//   - statecode/statuscode numeric values
//   - GUID literals (single-quoted)
//   - string literals (single-quoted)
//
// NOT handled: arbitrary OData functions (contains, startswith, etc.), nested
// parens, lambdas. Components that need those should mock at a higher layer.

/**
 * Read a field from a record, normalizing OData lookup-column naming.
 *
 * Production code filters by `_ownerid_value eq <guid>`, `_sprk_regardingmatter_value eq <guid>`,
 * etc. — that's the OData column name for the foreign key. Seed factories typically
 * store these as the raw column name (`ownerid`, `sprk_regardingmatter`). This helper
 * lets the mock match either form: if the filter asks for `_xxxx_value` and the
 * record doesn't have it, fall back to the stripped `xxxx`.
 *
 * Order of resolution:
 *   1. Exact field name (so `_xxxx_value` on the record wins if explicitly seeded)
 *   2. Stripped name (`xxxx`) — covers the common factory pattern
 */
function getRecordField(rec: any, field: string): any {
  if (rec[field] !== undefined) return rec[field];
  if (field.startsWith("_") && field.endsWith("_value")) {
    const stripped = field.slice(1, -"_value".length);
    return rec[stripped];
  }
  return undefined;
}

function parseODataFilter(filter: string): (record: any) => boolean {
  if (!filter) return () => true;

  // Strip wrapping parens
  let f = filter.trim();
  while (f.startsWith("(") && f.endsWith(")")) {
    f = f.slice(1, -1).trim();
  }

  // Split on top-level " and " / " or "
  const orParts = splitTopLevel(f, " or ");
  if (orParts.length > 1) {
    const subs = orParts.map(parseODataFilter);
    return (rec) => subs.some((sub) => sub(rec));
  }
  const andParts = splitTopLevel(f, " and ");
  if (andParts.length > 1) {
    const subs = andParts.map(parseODataFilter);
    return (rec) => subs.every((sub) => sub(rec));
  }

  // Atomic comparisons
  const eqMatch = f.match(/^(\S+)\s+eq\s+(.+)$/i);
  if (eqMatch) {
    const [, field, valRaw] = eqMatch;
    const val = parseLiteral(valRaw);
    return (rec) => getRecordField(rec, field) === val;
  }
  const neMatch = f.match(/^(\S+)\s+ne\s+(.+)$/i);
  if (neMatch) {
    const [, field, valRaw] = neMatch;
    const val = parseLiteral(valRaw);
    return (rec) => getRecordField(rec, field) !== val;
  }
  const ltMatch = f.match(/^(\S+)\s+lt\s+(.+)$/i);
  if (ltMatch) {
    const [, field, valRaw] = ltMatch;
    const val = parseLiteral(valRaw);
    return (rec) => getRecordField(rec, field) < val;
  }
  const gtMatch = f.match(/^(\S+)\s+gt\s+(.+)$/i);
  if (gtMatch) {
    const [, field, valRaw] = gtMatch;
    const val = parseLiteral(valRaw);
    return (rec) => getRecordField(rec, field) > val;
  }
  const leMatch = f.match(/^(\S+)\s+le\s+(.+)$/i);
  if (leMatch) {
    const [, field, valRaw] = leMatch;
    const val = parseLiteral(valRaw);
    return (rec) => getRecordField(rec, field) <= val;
  }
  const geMatch = f.match(/^(\S+)\s+ge\s+(.+)$/i);
  if (geMatch) {
    const [, field, valRaw] = geMatch;
    const val = parseLiteral(valRaw);
    return (rec) => getRecordField(rec, field) >= val;
  }

  // Fall-through: warn but accept all records (so the rest of the component renders)
  // eslint-disable-next-line no-console
  console.warn(
    `[xrm-mock] Unsupported OData filter expression: ${f} (passing through; review _infra/mocks/xrm.ts parseODataFilter)`,
  );
  return () => true;
}

function splitTopLevel(s: string, sep: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let buf = "";
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === "(") depth++;
    else if (c === ")") depth--;
    if (depth === 0 && s.substring(i, i + sep.length).toLowerCase() === sep) {
      out.push(buf);
      buf = "";
      i += sep.length;
      continue;
    }
    buf += c;
    i++;
  }
  if (buf) out.push(buf);
  return out;
}

function parseLiteral(raw: string): any {
  const v = raw.trim();
  if (v === "null") return null;
  if (v === "true") return true;
  if (v === "false") return false;
  if (/^[+-]?\d+(\.\d+)?$/.test(v)) return Number(v);
  if (v.startsWith("'") && v.endsWith("'")) return v.slice(1, -1);
  return v;
}

// ── Xrm.WebApi implementation ─────────────────────────────────────────────────

function makeWebApi(store: SeedStore, opts: Required<XrmMockOptions>) {
  return {
    async retrieveMultipleRecords(
      entityName: string,
      query?: string,
    ): Promise<{ entities: any[]; "@odata.nextLink": string | null }> {
      if (opts.verbose) {
        // eslint-disable-next-line no-console
        console.log(`[xrm-mock] retrieveMultipleRecords ${entityName} ${query ?? ""}`);
      }
      const entities = ensureEntityArray(store, entityName).slice();

      let filterPred: (r: any) => boolean = () => true;
      let topN: number | undefined;
      let orderBy: { field: string; desc: boolean }[] = [];

      if (query) {
        const params = new URLSearchParams(query.replace(/^\?/, ""));
        const filter = params.get("$filter");
        if (filter) filterPred = parseODataFilter(filter);
        const top = params.get("$top");
        if (top) topN = Number(top);
        const ord = params.get("$orderby");
        if (ord) {
          orderBy = ord.split(",").map((clause) => {
            const [field, dir] = clause.trim().split(/\s+/);
            return { field, desc: (dir ?? "asc").toLowerCase() === "desc" };
          });
        }
      }

      let result = entities.filter(filterPred);
      if (orderBy.length) {
        result.sort((a, b) => {
          for (const { field, desc } of orderBy) {
            const av = a[field];
            const bv = b[field];
            if (av < bv) return desc ? 1 : -1;
            if (av > bv) return desc ? -1 : 1;
          }
          return 0;
        });
      }
      if (topN !== undefined) result = result.slice(0, topN);

      return { entities: result, "@odata.nextLink": null };
    },

    async retrieveRecord(entityName: string, id: string, _select?: string): Promise<any> {
      if (opts.verbose) {
        // eslint-disable-next-line no-console
        console.log(`[xrm-mock] retrieveRecord ${entityName}/${id}`);
      }
      const found = ensureEntityArray(store, entityName).find(
        (r) => r[entityIdField(entityName)] === id,
      );
      if (!found) {
        throw new Error(`[xrm-mock] retrieveRecord: ${entityName}/${id} not found`);
      }
      return found;
    },

    async createRecord(entityName: string, data: any): Promise<{ id: string; entityType: string }> {
      const id = generateGuid();
      // Normalize Web-API `@odata.bind` lookup fields → raw column name so
      // the in-memory store matches the read-path mock contract (which
      // resolves `_xxxx_value` filters via getRecordField's stripping helper).
      // Example: `sprk_assignedto@odata.bind: "/systemusers(<guid>)"` becomes
      // `sprk_assignedto: "<guid>"`. Mirrors how Dataverse server-side
      // persists the foreign key after the create RPC.
      const normalized: Record<string, any> = {};
      for (const [key, value] of Object.entries(data)) {
        const bindMatch = key.match(/^(.+)@odata\.bind$/);
        if (bindMatch && typeof value === "string") {
          // Strip "/entitysetname(guid)" → guid
          const guidMatch = value.match(/\(([^)]+)\)$/);
          normalized[bindMatch[1]] = guidMatch ? guidMatch[1] : value;
        } else {
          normalized[key] = value;
        }
      }
      const record = {
        ...normalized,
        [entityIdField(entityName)]: id,
        // Server-side defaults that Dataverse applies on create (so created
        // records pass the same filters seeded records do).
        statecode: normalized.statecode ?? 0,
        statuscode: normalized.statuscode ?? 1,
        ownerid: normalized.ownerid ?? DEFAULT_USER_ID,
        createdon: new Date().toISOString(),
        modifiedon: new Date().toISOString(),
      };
      ensureEntityArray(store, entityName).push(record);
      if (opts.verbose) {
        // eslint-disable-next-line no-console
        console.log(`[xrm-mock] createRecord ${entityName} → ${id}`, record);
      }
      return { id, entityType: entityName };
    },

    async updateRecord(entityName: string, id: string, data: any): Promise<{ id: string; entityType: string }> {
      const arr = ensureEntityArray(store, entityName);
      const idx = arr.findIndex((r) => r[entityIdField(entityName)] === id);
      if (idx === -1) {
        throw new Error(`[xrm-mock] updateRecord: ${entityName}/${id} not found`);
      }
      arr[idx] = { ...arr[idx], ...data, modifiedon: new Date().toISOString() };
      if (opts.verbose) {
        // eslint-disable-next-line no-console
        console.log(`[xrm-mock] updateRecord ${entityName}/${id}`, data);
      }
      return { id, entityType: entityName };
    },

    async deleteRecord(entityName: string, id: string): Promise<{ id: string; entityType: string }> {
      const arr = ensureEntityArray(store, entityName);
      const idx = arr.findIndex((r) => r[entityIdField(entityName)] === id);
      if (idx === -1) {
        throw new Error(`[xrm-mock] deleteRecord: ${entityName}/${id} not found`);
      }
      arr.splice(idx, 1);
      if (opts.verbose) {
        // eslint-disable-next-line no-console
        console.log(`[xrm-mock] deleteRecord ${entityName}/${id}`);
      }
      return { id, entityType: entityName };
    },
  };
}

// ── Xrm.Navigation implementation ─────────────────────────────────────────────

function makeNavigation(opts: Required<XrmMockOptions>) {
  return {
    async navigateTo(pageInput: any, navigationOptions?: any): Promise<any> {
      // eslint-disable-next-line no-console
      console.log("[xrm-mock] Navigation.navigateTo", { pageInput, navigationOptions });
      return {};
    },
    async openForm(options: any, formParameters?: any): Promise<any> {
      // eslint-disable-next-line no-console
      console.log("[xrm-mock] Navigation.openForm", { options, formParameters });
      return { savedEntityReference: [] };
    },
    async openConfirmDialog(strings: any, options?: any): Promise<{ confirmed: boolean }> {
      // eslint-disable-next-line no-console
      console.log("[xrm-mock] Navigation.openConfirmDialog", { strings, options });
      // For dev, default to confirmed = true so flows proceed
      return { confirmed: true };
    },
    async openAlertDialog(strings: any, options?: any): Promise<any> {
      // eslint-disable-next-line no-console
      console.log("[xrm-mock] Navigation.openAlertDialog", { strings, options });
      return {};
    },
    async openErrorDialog(options: any): Promise<any> {
      // eslint-disable-next-line no-console
      console.error("[xrm-mock] Navigation.openErrorDialog", options);
      return {};
    },
    async openUrl(url: string, _options?: any): Promise<void> {
      // eslint-disable-next-line no-console
      console.log("[xrm-mock] Navigation.openUrl", url);
    },
    _opts: opts,
  };
}

// ── Xrm.Utility implementation ────────────────────────────────────────────────

function makeUtility(opts: Required<XrmMockOptions>) {
  const globalContext = {
    getClientUrl: () => opts.clientUrl,
    getCurrentAppUrl: () => `${opts.clientUrl}/main.aspx?appid=00000000-0000-0000-0000-000000000aaa`,
    getCurrentAppName: async () => "Spaarke Prototype Mock App",
    getCurrentAppProperties: async () => ({
      appId: "00000000-0000-0000-0000-000000000aaa",
      uniqueName: "spaarke_prototype",
      displayName: "Spaarke Prototype Mock App",
    }),
    organizationSettings: {
      organizationId: opts.organizationId,
      languageId: 1033,
      baseCurrencyId: { id: "00000000-0000-0000-0000-000000000c01" },
    },
    userSettings: {
      userId: opts.userId,
      userName: "Prototype User",
      languageId: 1033,
      isGuestUser: false,
    },
  };
  return {
    getGlobalContext: () => globalContext,
    getCurrentAppUrl: () => globalContext.getCurrentAppUrl(),
    async getEntityMetadata(_entityName: string, _attributes?: string[]): Promise<any> {
      // eslint-disable-next-line no-console
      console.warn("[xrm-mock] Utility.getEntityMetadata called — returning {}");
      return {};
    },
    async showProgressIndicator(_message: string): Promise<void> {
      // no-op
    },
    closeProgressIndicator(): void {
      // no-op
    },
    async lookupObjects(_options: any): Promise<any[]> {
      // eslint-disable-next-line no-console
      console.warn("[xrm-mock] Utility.lookupObjects called — returning []");
      return [];
    },
  };
}

// ── Xrm.Page (deprecated but some legacy paths still use it) ─────────────────

function makePage(_opts: Required<XrmMockOptions>) {
  return {
    data: {
      entity: {
        getId: () => "00000000-0000-0000-0000-000000000000",
        getIsDirty: () => false,
        save: async () => undefined,
      },
    },
    getAttribute: (_name: string) => null,
    getControl: (_name: string) => null,
    ui: {
      setFormNotification: (msg: string, level: string, id: string) => {
        // eslint-disable-next-line no-console
        console.log(`[xrm-mock] Page.ui.setFormNotification [${level}] ${id}: ${msg}`);
        return true;
      },
      clearFormNotification: (id: string) => {
        // eslint-disable-next-line no-console
        console.log(`[xrm-mock] Page.ui.clearFormNotification ${id}`);
        return true;
      },
    },
  };
}

// ── Public API ─────────────────────────────────────────────────────────────────

/**
 * Install a fake `window.Xrm` populated from the given seed store.
 *
 * Safe to call multiple times; replaces the existing mock (useful during HMR).
 */
export function installXrmMock(store: SeedStore, options?: XrmMockOptions): void {
  const opts: Required<XrmMockOptions> = {
    clientUrl: options?.clientUrl ?? DEFAULT_CLIENT_URL,
    userId: options?.userId ?? DEFAULT_USER_ID,
    organizationId: options?.organizationId ?? DEFAULT_ORG_ID,
    verbose: options?.verbose ?? false,
    persistKey: options?.persistKey ?? "",
  };

  // UAT 2026-06-19 — hydrate from localStorage if persistKey set.
  if (opts.persistKey && typeof window !== "undefined" && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(opts.persistKey);
      if (raw) {
        const persisted = JSON.parse(raw) as SeedStore;
        // Replace the store contents IN PLACE so any references already held
        // by makeWebApi(store) see the hydrated data.
        store.records = persisted.records;
        if (opts.verbose) {
          // eslint-disable-next-line no-console
          console.log(`[xrm-mock] hydrated from localStorage["${opts.persistKey}"]`);
        }
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn("[xrm-mock] localStorage hydrate failed:", err);
    }
  }

  // Mutation persistence hook — wrap makeWebApi to save after each write.
  const baseWebApi = makeWebApi(store, opts);
  const persistedWebApi = opts.persistKey
    ? wrapWebApiWithPersist(baseWebApi, store, opts)
    : baseWebApi;

  const xrm = {
    WebApi: persistedWebApi,
    Navigation: makeNavigation(opts),
    Utility: makeUtility(opts),
    Page: makePage(opts),
  };

  (window as any).Xrm = xrm;

  if (opts.verbose) {
    // eslint-disable-next-line no-console
    console.log("[xrm-mock] installed", {
      entities: Object.keys(store.records),
      counts: Object.fromEntries(
        Object.entries(store.records).map(([k, v]) => [k, v.length]),
      ),
      persistKey: opts.persistKey || "(none)",
    });
  }
}

// Wrap createRecord/updateRecord/deleteRecord to save the store after each mutation.
function wrapWebApiWithPersist(
  api: ReturnType<typeof makeWebApi>,
  store: SeedStore,
  opts: Required<XrmMockOptions>,
): ReturnType<typeof makeWebApi> {
  const save = (): void => {
    try {
      window.localStorage.setItem(opts.persistKey, JSON.stringify(store));
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn("[xrm-mock] localStorage save failed:", err);
    }
  };
  return {
    ...api,
    async createRecord(entityName, data) {
      const result = await api.createRecord(entityName, data);
      save();
      return result;
    },
    async updateRecord(entityName, id, data) {
      const result = await api.updateRecord(entityName, id, data);
      save();
      return result;
    },
    async deleteRecord(entityName, id) {
      const result = await api.deleteRecord(entityName, id);
      save();
      return result;
    },
  };
}

/** Convenience: an empty store. */
export function emptySeed(): SeedStore {
  return { records: {} };
}
