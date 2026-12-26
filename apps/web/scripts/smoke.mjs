#!/usr/bin/env node
/**
 * BNPay smoke test.
 *
 * Read-only by default: verifies RPC, deployed contracts, token
 * balances, ActivityRegistry reads, PaymentRequest reads, the Zama
 * SpendingGuard read path, and Anoma backend/indexer reachability.
 *
 * Usage:
 *   node apps/web/scripts/smoke.mjs                # read-only checks
 *   node apps/web/scripts/smoke.mjs --write        # + one registry record tx (needs SMOKE_PRIVATE_KEY)
 *
 * Env (defaults target BSC testnet):
 *   SMOKE_RPC_URL      RPC endpoint
 *   SMOKE_ADDRESS      wallet address to inspect
 *   SMOKE_PRIVATE_KEY  signer for --write
 *   SMOKE_CHAIN_ID     expected chain id (default 97)
 *   SMOKE_REGISTRY     ActivityRegistry address
 *   SMOKE_REQUESTS     PaymentRequest address
 *   SMOKE_GUARD        ConfidentialSpendingGuard address
 *   SMOKE_USDC         public USDCMock address
 *   SMOKE_CUSDC        confidential cUSDCMock address
 */

import {
  createPublicClient,
  createWalletClient,
  http,
  keccak256,
  stringToBytes,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { bsc, bscTestnet } from "viem/chains";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Load env files (first definition wins; app dir takes precedence over root).
const here = path.dirname(fileURLToPath(import.meta.url));
for (const base of [path.resolve(here, ".."), path.resolve(here, "../..")]) {
  for (const name of [".env", ".env.local"]) {
    try {
      process.loadEnvFile(path.join(base, name));
    } catch {
      // File absent — fine.
    }
  }
}

const RPC_URL =
  process.env.SMOKE_RPC_URL ??
  "https://bsc-testnet.publicnode.com";
const CHAIN_ID = Number(process.env.SMOKE_CHAIN_ID ?? 97);
const ADDRESS = process.env.SMOKE_ADDRESS;
const WRITE = process.argv.includes("--write");

const REGISTRY =
  process.env.SMOKE_REGISTRY ??
  "0x692050a31F0E5bF3C11f4e1C013AF86C9d4a7575";
const REQUESTS =
  process.env.SMOKE_REQUESTS ??
  "0x87A94A576e001FC44A206c75841551ba72593320";
const GUARD =
  process.env.SMOKE_GUARD ??
  "0x79d74E8799881524de20cc294744137Db840853f";
const USDC =
  process.env.SMOKE_USDC ??
  "0xF468c93b4F9c5Fc72698d0674B7C5c61ceD124DC";
const CUSDC =
  process.env.SMOKE_CUSDC ??
  "0xbD875FBC6048461f703691793049Da082CeF9e78";

const ANOMA_BACKEND = "https://pay.v2.prod.heliax.app";
const ANOMA_INDEXER = "https://galileo.v2.prod.heliax.app";

const chain = CHAIN_ID === 56 ? bsc : bscTestnet;
const client = createPublicClient({ chain, transport: http(RPC_URL) });

const REGISTRY_ABI = [
  {
    type: "function",
    name: "activityCount",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "getActivity",
    stateMutability: "view",
    inputs: [
      { name: "user", type: "address" },
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [
      {
        name: "out",
        type: "tuple[]",
        components: [
          { name: "id", type: "uint256" },
          { name: "user", type: "address" },
          { name: "kind", type: "uint8" },
          { name: "refId", type: "bytes32" },
          { name: "counterparty", type: "address" },
          { name: "amount", type: "uint256" },
          { name: "privacy", type: "uint8" },
          { name: "incoming", type: "bool" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },
  {
    type: "function",
    name: "record",
    stateMutability: "nonpayable",
    inputs: [
      { name: "kind", type: "uint8" },
      { name: "refId", type: "bytes32" },
      { name: "counterparty", type: "address" },
      { name: "amount", type: "uint256" },
      { name: "privacy", type: "uint8" },
    ],
    outputs: [],
  },
];

const REQUEST_ABI = [
  {
    type: "function",
    name: "getUserRequests",
    stateMutability: "view",
    inputs: [
      { name: "user", type: "address" },
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bytes32[]" }],
  },
  {
    type: "function",
    name: "getPayerRequests",
    stateMutability: "view",
    inputs: [
      { name: "user", type: "address" },
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bytes32[]" }],
  },
  {
    type: "function",
    name: "getRequest",
    stateMutability: "view",
    inputs: [{ name: "requestId", type: "bytes32" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "id", type: "bytes32" },
          { name: "requester", type: "address" },
          { name: "payer", type: "address" },
          { name: "amount", type: "uint256" },
          { name: "tokenKind", type: "uint8" },
          { name: "expiresAt", type: "uint256" },
          { name: "status", type: "uint8" },
          { name: "createdAt", type: "uint256" },
          { name: "payload", type: "bytes" },
          { name: "paidBy", type: "address" },
          { name: "paidTx", type: "bytes32" },
        ],
      },
    ],
  },
  {
    type: "function",
    name: "requestStatus",
    stateMutability: "view",
    inputs: [{ name: "", type: "bytes32" }],
    outputs: [{ name: "", type: "uint8" }],
  },
  {
    type: "function",
    name: "activityRegistry",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },
];

const GUARD_ABI = [
  {
    type: "function",
    name: "getSpendingLimit",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "bytes32" }],
  },
];

const ERC20_ABI = [
  {
    type: "function",
    name: "decimals",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint8" }],
  },
  {
    type: "function",
    name: "symbol",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "string" }],
  },
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
];

let failures = 0;
const results = [];

function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

async function getCode(address) {
  try {
    const code = await client.getBytecode({ address });
    return Boolean(code && code !== "0x");
  } catch {
    return false;
  }
}

async function main() {
  console.log(`BNPay smoke test — chain ${CHAIN_ID}, rpc ${RPC_URL}\n`);

  // 1. RPC / chain
  try {
    const [chainId, block] = await Promise.all([
      client.getChainId(),
      client.getBlockNumber(),
    ]);
    check("rpc reachable", true, `chainId=${chainId} block=${block}`);
    check("chain id matches", chainId === CHAIN_ID, `expected ${CHAIN_ID}`);
  } catch (err) {
    check("rpc reachable", false, String(err));
    return finish();
  }

  // 2. Deployed contracts have code
  for (const [name, addr] of [
    ["ActivityRegistry", REGISTRY],
    ["PaymentRequest", REQUESTS],
    ["ConfidentialSpendingGuard", GUARD],
    ["USDCMock", USDC],
    ["cUSDCMock", CUSDC],
  ]) {
    check(`${name} deployed`, await getCode(addr), addr);
  }

  // 2b. PaymentRequest -> ActivityRegistry link
  try {
    const linked = await client.readContract({
      address: REQUESTS,
      abi: REQUEST_ABI,
      functionName: "activityRegistry",
    });
    check(
      "PaymentRequest linked to registry",
      linked.toLowerCase() === REGISTRY.toLowerCase(),
      linked,
    );
  } catch (err) {
    check("PaymentRequest linked to registry", false, String(err).slice(0, 120));
  }

  // 3. Token reads
  for (const [name, addr] of [
    ["USDCMock", USDC],
    ["cUSDCMock", CUSDC],
  ]) {
    try {
      const [decimals, symbol] = await Promise.all([
        client.readContract({
          address: addr,
          abi: ERC20_ABI,
          functionName: "decimals",
        }),
        client.readContract({
          address: addr,
          abi: ERC20_ABI,
          functionName: "symbol",
        }),
      ]);
      check(`${name} metadata`, true, `${symbol} (${decimals} decimals)`);
      if (ADDRESS) {
        try {
          const balance = await client.readContract({
            address: addr,
            abi: ERC20_ABI,
            functionName: "balanceOf",
            args: [ADDRESS],
          });
          check(`${name} balanceOf`, true, `${balance} raw units`);
        } catch {
          // FHE (confidential) tokens revert on plain eth_call balanceOf —
          // balances are read through the Zama SDK offchain instead.
          console.log(`SKIP  ${name} balanceOf — FHE token, read via Zama SDK`);
        }
      }
    } catch (err) {
      check(`${name} metadata`, false, String(err).slice(0, 120));
    }
  }

  // 4. ActivityRegistry reads (need SMOKE_ADDRESS)
  if (ADDRESS) {
    try {
      const count = await client.readContract({
        address: REGISTRY,
        abi: REGISTRY_ABI,
        functionName: "activityCount",
        args: [ADDRESS],
      });
      check("registry activityCount", true, `${count} entries`);

      if (count > 0n) {
        const entries = await client.readContract({
          address: REGISTRY,
          abi: REGISTRY_ABI,
          functionName: "getActivity",
          args: [ADDRESS, 0n, count > 5n ? 5n : count],
        });
        check("registry getActivity", true, `${entries.length} entries read`);
      }

      const [userReqs, payerReqs] = await Promise.all([
        client.readContract({
          address: REQUESTS,
          abi: REQUEST_ABI,
          functionName: "getUserRequests",
          args: [ADDRESS, 0n, 10n],
        }),
        client.readContract({
          address: REQUESTS,
          abi: REQUEST_ABI,
          functionName: "getPayerRequests",
          args: [ADDRESS, 0n, 10n],
        }),
      ]);
      check(
        "payment requests",
        true,
        `${userReqs.length} created, ${payerReqs.length} paying`,
      );

      for (const id of [...userReqs, ...payerReqs].slice(0, 3)) {
        const req = await client.readContract({
          address: REQUESTS,
          abi: REQUEST_ABI,
          functionName: "getRequest",
          args: [id],
        });
        const status = await client.readContract({
          address: REQUESTS,
          abi: REQUEST_ABI,
          functionName: "requestStatus",
          args: [id],
        });
        check(
          `request ${id.slice(0, 10)}…`,
          true,
          `amount=${req.amount} tokenKind=${req.tokenKind} status=${status}`,
        );
      }
    } catch (err) {
      check("registry reads", false, String(err).slice(0, 160));
    }

    // 5. Zama SpendingGuard read path (getSpendingLimit uses msg.sender)
    try {
      const limit = await client.readContract({
        address: GUARD,
        abi: GUARD_ABI,
        functionName: "getSpendingLimit",
        account: ADDRESS,
      });
      check(
        "spending guard getSpendingLimit",
        true,
        limit === "0x0000000000000000000000000000000000000000000000000000000000000000"
          ? "no limit set"
          : `handle=${limit}`,
      );
    } catch (err) {
      check(
        "spending guard getSpendingLimit",
        false,
        `reverted or RPC error: ${String(err).slice(0, 120)}`,
      );
    }
  } else {
    console.log("SKIP  account-scoped checks (set SMOKE_ADDRESS)");
  }

  // 6. Anoma backend + indexer reachability
  try {
    const res = await fetch(`${ANOMA_BACKEND}/configuration/all`);
    const body = await res.json();
    const enabled = (body.configurations ?? []).filter((c) => c.enabled);
    check(
      "anoma backend reachable",
      res.ok,
      `${enabled.length} enabled chains: ${enabled.map((c) => c.chain).join(", ")}`,
    );
  } catch (err) {
    check("anoma backend reachable", false, String(err).slice(0, 120));
  }

  try {
    const res = await fetch(`${ANOMA_INDEXER}/nullifying-transactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nullifiers: [] }),
    });
    check("anoma indexer reachable", res.ok, `HTTP ${res.status}`);
  } catch (err) {
    check("anoma indexer reachable", false, String(err).slice(0, 120));
  }

  // 7. Optional write check: record an OTHER activity entry onchain.
  if (WRITE) {
    const key = process.env.SMOKE_PRIVATE_KEY;
    if (!key) {
      check("write: record activity", false, "SMOKE_PRIVATE_KEY not set");
    } else {
      try {
        const account = privateKeyToAccount(key);
        const wallet = createWalletClient({
          account,
          chain,
          transport: http(RPC_URL),
        });
        const hash = await wallet.writeContract({
          address: REGISTRY,
          abi: REGISTRY_ABI,
          functionName: "record",
          args: [
            4, // OTHER
            keccak256(stringToBytes(`smoke-${Date.now()}`)),
            "0x0000000000000000000000000000000000000000",
            0n,
            0,
          ],
        });
        const receipt = await client.waitForTransactionReceipt({ hash });
        check(
          "write: record activity",
          receipt.status === "success",
          `${hash} (${receipt.status})`,
        );
        if (ADDRESS) {
          const count = await client.readContract({
            address: REGISTRY,
            abi: REGISTRY_ABI,
            functionName: "activityCount",
            args: [account.address],
          });
          check("write: read-back activityCount", count > 0n, `${count}`);
        }
      } catch (err) {
        check("write: record activity", false, String(err).slice(0, 160));
      }
    }
  }

  finish();
}

function finish() {
  console.log(
    `\n${failures === 0 ? "ALL CHECKS PASSED" : `${failures} CHECK(S) FAILED`}`,
  );
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
