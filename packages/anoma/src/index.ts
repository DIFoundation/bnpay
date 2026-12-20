/**
 * Anoma integration boundary.
 * Initialize the Anoma WASM SDK only in a browser/client context.
 * Never expose serialized keyrings or private key material to a server.
 */
export type AnomaIntegrationStatus =
  | "not_configured"
  | "configured"
  | "ready"
  | "error";
