import {
  aggregateTokenBalances,
  attachNullifiers,
  deserializeResourcesPayload,
  isAllowedToken,
  NullifierKey,
  pickNonEphemeralResources,
  type AppResource,
  type SupportedChainConfig,
  type TokenId,
  type UserKeyring,
} from "@anomaorg/anoma-app-sdk";
import {
  toHex,
} from "@anomaorg/anoma-app-sdk/primitives";
import {
  getChains,
  getEncryptedResources,
  getSpentNullifiers,
} from "./anoma-api";

/** Fetches chain configs once (cached). */
let chainsCache: SupportedChainConfig[] | null = null;
export async function getAnomaChains(): Promise<SupportedChainConfig[]> {
  if (!chainsCache) chainsCache = await getChains();
  return chainsCache;
}

export interface AnomaBalance {
  token: { symbol: string; address: string; decimals: number; network: string };
  formatted: string;
  resources: AppResource[];
}

/** Decrypts indexer resources and returns unspent balances + spendable resources. */
export async function getAnomaBalances(
  keyring: UserKeyring,
): Promise<{ balances: AnomaBalance[]; resources: AppResource[]; chains: SupportedChainConfig[] }> {
  const chains = await getAnomaChains();

  const encryptedResources = await getEncryptedResources({
    privateKey: toHex(keyring.discoveryKeyPair.privateKey),
    publicKey: toHex(keyring.discoveryKeyPair.publicKey),
  });

  const networks = new Map(chains.map((c) => [c.chainId, c.network]));
  const tokens = chains.flatMap((chain) => chain.tokens);

  const decrypted = await deserializeResourcesPayload(
    keyring.encryptionKeyPair.privateKey,
    encryptedResources,
  );
  const owned = attachNullifiers(
    pickNonEphemeralResources(decrypted),
    new NullifierKey(keyring.nullifierKeyPair.nk),
  );
  const spent = await getSpentNullifiers(owned.map((r) => r.nullifierHex));

  const resources = owned.flatMap((r): AppResource[] => {
    const network = networks.get(r.chainId);
    if (!network || spent.has(r.nullifierHex)) return [];
    if (!isAllowedToken(tokens, network, r.erc20TokenAddress)) return [];
    return [
      {
        ...r.encoded,
        chainId: r.chainId,
        network,
        erc20TokenAddress: r.erc20TokenAddress,
        forwarder: r.forwarder,
      },
    ];
  });

  const { balancesPerToken } = aggregateTokenBalances(resources, tokens, {});
  const balances = Object.values(balancesPerToken).map((b) => ({
    token: {
      symbol: b.token.symbol,
      address: b.token.address,
      decimals: b.token.decimals,
      network: b.token.network,
    },
    formatted: b.formatted,
    resources,
  }));

  return { balances, resources, chains };
}
