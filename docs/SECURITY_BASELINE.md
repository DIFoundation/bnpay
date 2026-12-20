# Security Baseline

- Never commit `.env`, private keys, seed phrases, serialized Anoma keyrings or API secrets.
- Use a dedicated low-value test wallet for testnet deployments.
- Keep Anoma keyring operations client-side; do not send secret key material to application servers.
- Treat QR codes, payment links and payment requests as untrusted input; show recipient and amount confirmation before signing.
- Never let an AI agent or backend sign or submit a user payment without explicit user authorization.
- Validate chain ID, token address, decimals, amount bounds and recipient before transaction construction.
- Use separate public/private UI states and explain metadata that remains public.
- Add tests for replay, duplicate payment requests, unauthorized withdrawals, spending-limit boundaries and stale schedules.
- Complete an independent security review before any mainnet deployment.
