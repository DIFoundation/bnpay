# BNPay Bootstrap Kit

Run from inside the empty folder you created for BNPay:

```bash
cp /path/to/bootstrap-bnpay.sh .
chmod +x bootstrap-bnpay.sh
./bootstrap-bnpay.sh
```

Requirements: Node.js 22+, pnpm, Git. Foundry is required for contract build/test commands.

The script creates a pnpm/Turborepo monorepo, scaffolds the Next.js app, installs the documented Anoma App SDK and EVM primitives, creates wallet/Anoma package boundaries, and clones Zama's official FHEVM Foundry starter into `contracts/zama`.

It intentionally does not create a fake embedded-wallet implementation or claim the privacy integrations are complete. See the generated `docs/INTEGRATION_SPIKES.md`.
