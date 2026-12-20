# BNPay

A self-custodial, onchain finance application with user-selectable public and private payment flows.

## Workspace

- `apps/web` — Next.js web application
- `packages/wallet` — wallet-provider abstraction (external + embedded provider adapters)
- `packages/anoma` — AnomaPay integration boundary
- `packages/config` — shared app/network configuration
- `packages/shared` — shared types and utilities
- `contracts/zama` — official Zama FHEVM Foundry starter
- `docs` — product, architecture, integration and delivery documentation

## Requirements

- Node.js 22+
- pnpm
- Git
- Foundry (`forge` and `cast`) for Zama contract development

## Commands

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm build

# Zama contracts
forge build --root contracts/zama
forge test --root contracts/zama -vvv
```

See `docs/INTEGRATION_SPIKES.md` before treating either privacy integration as complete.
