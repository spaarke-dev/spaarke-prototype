/**
 * MockDataverseClient — a reusable `IDataverseClient` for prototype harnesses that
 * mount the production `<DataGrid configId=... dataverseClient={...} />` against
 * SEEDED data (no real Xrm / BFF).
 *
 * Structurally implements the framework's 5-method contract
 * (`src/client/shared/Spaarke.UI.Components/src/services/IDataverseClient.ts`):
 *   retrieveRecord · retrieveSavedQuery · retrieveSavedQueriesForEntity ·
 *   retrieveEntityMetadata · retrieveMultipleRecords
 *
 * Serves records straight out of a `SeedStore` plus a caller-supplied registry of
 * grid configs (`sprk_configjson` strings) + projected entity metadata. Uses an
 * INLINE `source` in the config so `retrieveSavedQuery` is never hit; `fetchXml`
 * is ignored by `retrieveMultipleRecords` (an optional per-entity predicate does the
 * filtering the real FetchXML would).
 *
 * Design-for-reuse: ANY future harness that needs the real DataGrid can `new
 * MockDataverseClient({ store, gridConfigs, metadata })` — first consumer is
 * email-communication-intelligence-r2-uat (the reconciliation grid).
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import type { SeedStore } from "./xrm";

export interface MockDataverseClientOptions {
  /** The same SeedStore passed to `installMocks({ seed })`. */
  store: SeedStore;
  /** configId → `sprk_configjson` STRING (JSON.stringify of a DataGridConfiguration). */
  gridConfigs?: Record<string, string>;
  /** entity logical name → projected EntityMetadata (`{ primaryIdAttribute, primaryNameAttribute, attributes }`). */
  metadata?: Record<string, any>;
  /** Optional per-entity row predicate (stands in for the FetchXML filter, e.g. type = Email). */
  filter?: Record<string, (record: any) => boolean>;
}

export class MockDataverseClient {
  constructor(private readonly opts: MockDataverseClientOptions) {}

  private recordsFor(entityName: string): any[] {
    return (this.opts.store.records as Record<string, any[]>)[entityName] ?? [];
  }

  async retrieveRecord<T = any>(entityName: string, id: string, _select?: string[]): Promise<T> {
    if (entityName === "sprk_gridconfiguration") {
      const json = this.opts.gridConfigs?.[id];
      if (!json) throw new Error(`[MockDataverseClient] no grid config registered for configId=${id}`);
      return { sprk_gridconfigurationid: id, sprk_configjson: json } as unknown as T;
    }
    const idField = `${entityName}id`;
    const rec = this.recordsFor(entityName).find((r) => r[idField] === id || r.id === id);
    if (!rec) throw new Error(`[MockDataverseClient] no ${entityName} record with id=${id}`);
    return rec as T;
  }

  async retrieveSavedQuery(savedQueryId: string): Promise<any> {
    // Inline-source configs never call this; throw loudly if a config uses a savedquery source.
    throw new Error(
      `[MockDataverseClient] retrieveSavedQuery(${savedQueryId}) — use source.type="inline" in the mock config`,
    );
  }

  async retrieveSavedQueriesForEntity(_entityName: string): Promise<any[]> {
    // Best-effort in the framework (failure → []); no sibling views in the harness.
    return [];
  }

  async retrieveEntityMetadata(entityName: string): Promise<any> {
    const md = this.opts.metadata?.[entityName];
    if (!md) throw new Error(`[MockDataverseClient] no metadata registered for entity=${entityName}`);
    return md;
  }

  async retrieveMultipleRecords<T = any>(
    entityName: string,
    _fetchXml: string,
  ): Promise<{ entities: T[]; moreRecords: boolean; pagingCookie?: string }> {
    let recs = this.recordsFor(entityName);
    const predicate = this.opts.filter?.[entityName];
    if (predicate) recs = recs.filter(predicate);
    // Single page — the harness seed is small; no paging cookie chain.
    return { entities: recs as T[], moreRecords: false };
  }
}
