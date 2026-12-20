# Release and Hackathon Submission Checklist

## 1. Product readiness

-   [ ] P0 user journeys work end-to-end.
-   [ ] Public payment completes on BNB testnet.
-   [ ] Anoma shielded transfer completes end-to-end.
-   [ ] Zama FHE comparison works for allowed and rejected cases.
-   [ ] FHE result actually gates the intended operation.
-   [ ] Payment request, link and QR flows work.
-   [ ] Wallet rejection and transaction failure states are handled.
-   [ ] No critical/high unresolved issue affects the demo path.

## 2. Security and privacy

-   [ ] No private keys, seed phrases or encryption secrets in
    repository.
-   [ ] No sensitive values in logs or public events.
-   [ ] Anoma deposit/withdrawal metadata limitations documented.
-   [ ] Zama ACL and decryption behavior tested.
-   [ ] No silent public fallback.
-   [ ] All transactions require explicit authorization or bounded prior
    permission.
-   [ ] Contract addresses and chain IDs verified.
-   [ ] Dependencies and environment configuration reviewed.

## 3. Deployment

-   [ ] Production build succeeds.
-   [ ] Environment variables configured.
-   [ ] Testnet contracts deployed and verified.
-   [ ] Frontend deployment works.
-   [ ] RPC/indexer availability checked.
-   [ ] Demo wallets funded with test tokens.
-   [ ] Demo transactions rehearsed.
-   [ ] Backup demo plan prepared.

## 4. Documentation

-   [ ] README includes setup instructions.
-   [ ] Architecture diagram is current.
-   [ ] Privacy model and limitations are clear.
-   [ ] Contract addresses and versions are recorded.
-   [ ] Test instructions are reproducible.
-   [ ] Known limitations are documented.
-   [ ] No secret values in screenshots or docs.

## 5. Hackathon submission

-   [ ] Project name and short description finalized.
-   [ ] Full project description completed.
-   [ ] Code repository is accessible.
-   [ ] Live app URL works.
-   [ ] X introduction/thread published.
-   [ ] Demo video recorded and accessible.
-   [ ] Three-minute Zama pitch requirement satisfied.
-   [ ] Required track integrations clearly demonstrated.
-   [ ] Submission form completed before deadline.
-   [ ] Final submission confirmation saved.

## 6. Demo narrative

1.  Problem: familiar payment apps are convenient but users have limited
    control over custody/privacy; many onchain apps are difficult to
    use.
2.  Product: self-custodial everyday payments with selectable privacy.
3.  Public payment: demonstrate ordinary transparent settlement.
4.  Anoma: demonstrate shielded payment and explain what it protects.
5.  Zama: demonstrate encrypted spending guard and both allowed/rejected
    outcomes.
6.  Security: show explicit authorization and privacy disclosures.
7.  Roadmap: scheduled payments, merchant payments and lending after the
    MVP.
