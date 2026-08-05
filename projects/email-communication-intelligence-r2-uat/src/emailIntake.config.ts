/**
 * Email-intake reconciliation grid — mock config + metadata for the harness.
 *
 * Feeds the production `<DataGrid>` via `MockDataverseClient`:
 *  - `EMAIL_INTAKE_CONFIG_ID` → the configId prop
 *  - `EMAIL_INTAKE_CONFIG_JSON` → a v1.0 DataGridConfiguration (INLINE source, so
 *    `retrieveSavedQuery` is never called) declaring the reconciliation columns
 *  - `SPRK_COMMUNICATION_METADATA` → projected metadata the framework needs to
 *    resolve primary id/name + render option-set cells
 *  - `emailOnly` → the row predicate standing in for the FetchXML type=Email filter
 *
 * These mirror the R2 spec FR-E1/E2 columns: reviewed-status · date · from · to ·
 * subject · Related-to.
 */

export const EMAIL_INTAKE_CONFIG_ID = "email-intake";

// sprk_communicationtype: 100000000 = Email (see factories/sprk_communication.ts).
const EMAIL_TYPE = 100000000;

const FETCH_XML = [
  '<fetch version="1.0" mapping="logical">',
  '  <entity name="sprk_communication">',
  '    <attribute name="sprk_communicationid" />',
  '    <attribute name="sprk_subject" />',
  '    <attribute name="sprk_from" />',
  '    <attribute name="sprk_to" />',
  '    <attribute name="sprk_receiveddate" />',
  '    <attribute name="sprk_associationstatus" />',
  '    <attribute name="sprk_regardingrecordname" />',
  '    <attribute name="sprk_body" />',
  `    <filter type="and"><condition attribute="sprk_communicationtype" operator="eq" value="${EMAIL_TYPE}" /></filter>`,
  '    <order attribute="sprk_receiveddate" descending="true" />',
  "  </entity>",
  "</fetch>",
].join("\n");

const LAYOUT_XML = [
  '<grid name="resultset" object="1" jump="sprk_subject" select="1" icon="1" preview="1">',
  '  <row name="result" id="sprk_communicationid">',
  '    <cell name="sprk_associationstatus" width="140" />',
  '    <cell name="sprk_receiveddate" width="120" />',
  '    <cell name="sprk_from" width="200" />',
  '    <cell name="sprk_to" width="200" />',
  '    <cell name="sprk_subject" width="300" />',
  '    <cell name="sprk_regardingrecordname" width="260" />',
  "  </row>",
  "</grid>",
].join("\n");

export const EMAIL_INTAKE_CONFIG_JSON = JSON.stringify({
  _version: "1.0",
  source: { type: "inline", fetchXml: FETCH_XML, layoutXml: LAYOUT_XML },
  display: { title: "Email reconciliation", densityDefault: "comfortable" },
  behavior: { selectionMode: "multi", pageSize: 25, enableSorting: true },
  filterChips: { mode: "auto" },
  columns: {
    sprk_associationstatus: { label: "Status", width: 140 },
    sprk_receiveddate: { label: "Received", renderer: "date", width: 120 },
    sprk_from: { label: "From", width: 200 },
    sprk_to: { label: "To", width: 200 },
    sprk_subject: { label: "Subject", width: 300 },
    sprk_regardingrecordname: { label: "Related to", width: 260 },
  },
});

/** Projected metadata (matches the framework's EntityMetadata shape). */
export const SPRK_COMMUNICATION_METADATA = {
  primaryIdAttribute: "sprk_communicationid",
  primaryNameAttribute: "sprk_subject",
  attributes: {
    sprk_communicationid: { attributeType: "Uniqueidentifier", isPrimaryId: true, displayName: "Communication" },
    sprk_subject: { attributeType: "String", isPrimaryName: true, displayName: "Subject" },
    sprk_from: { attributeType: "String", displayName: "From" },
    sprk_to: { attributeType: "String", displayName: "To" },
    sprk_receiveddate: { attributeType: "DateTime", format: "DateAndTime", displayName: "Received" },
    sprk_regardingrecordname: { attributeType: "String", displayName: "Related to" },
    sprk_associationstatus: {
      attributeType: "Picklist",
      displayName: "Association status",
      optionSet: [
        { value: 100000000, label: "Resolved" },
        { value: 100000001, label: "Pending Review" },
        { value: 100000003, label: "Suggested" },
        { value: 100000004, label: "Ambiguous" },
      ],
    },
    sprk_body: { attributeType: "Memo", displayName: "Body" },
  },
} as const;

/** Row predicate standing in for the FetchXML type=Email filter. */
export const emailOnly = (r: Record<string, unknown>): boolean =>
  r["sprk_communicationtype"] === EMAIL_TYPE;
