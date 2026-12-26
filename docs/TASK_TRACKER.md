# Project Task Tracker

**Rule:** Update this file whenever task status changes. Use
`PROJECT_STATUS.xlsx` for filtering and assigning owners.

## Status definitions

-   Not started
-   In progress
-   Blocked
-   In review
-   Done
-   Deferred

## V0.1 --- Technical proof

  ---------------------------------------------------------------------------------------
  ID          Task                        Priority    Status      Depends on  Evidence /
                                                                              notes
  ----------- --------------------------- ----------- ----------- ----------- -----------
  T001        Create monorepo and         P0          Done        ---         pnpm
              workspace                                                        workspace +
                                                                              turbo;
                                                                              install,
                                                                              typecheck,
                                                                              lint pass

  T002        Scaffold Next.js TypeScript P0          Done        T001        App Router
              app                                                              app under
                                                                              `apps/web`

  T003        Configure BNB testnet RPC   P0          Done        T002        wagmi
              and chain                                                        `bscTestnet`
                                                                              (chain 97);
                                                                              RPC URL via
                                                                              env

  T004        Configure Foundry and local P0          Done        T001        forge 1.5.1;
              Anvil                                                            `contracts/zama`
                                                                              builds and
                                                                              tests pass;
                                                                              Anvil not yet
                                                                              used

  T005        Connect external EVM wallet P0          Done        T002        wagmi
                                                                              injected
                                                                              connector;
                                                                              connect /
                                                                              disconnect /
                                                                              chain switch

  T006        Verify Anoma SDK            P0          Done        T002        @anomaorg/
              package/version/runtime                                         anoma-app-sdk
                                                                              2.0.1 installs
                                                                              and WASM init
                                                                              verified at
                                                                              `/dev/anoma`

  T007        Verify Anoma                P0          Done        T006        Heliax
              endpoints/indexer/service                                        backend +
              access                                                           indexer open
                                                                              since
                                                                              2026-12-22
                                                                              (`pay.v2.
                                                                              prod.heliax.
                                                                              app`,
                                                                              `galileo.v2.
                                                                              prod.heliax.
                                                                              app`); client
                                                                              ported to
                                                                              `packages/
                                                                              anoma`

  T008        Prove Anoma keyring and Pay P0          Done        T006        `AnomaIdentity`
              Address                                                         derives keyring
                                                                              from wallet
                                                                              signature and
                                                                              generates +
                                                                              validates Pay
                                                                              Address

  T009        Prove Anoma                 P0          In progress T007,T008   Shielded
              deposit/transfer/withdraw                                        transfer
              flow                                                             implemented
                                                                              in
                                                                              `packages/
                                                                              anoma` +
                                                                              `/payments`,
                                                                              gated to BSC
                                                                              mainnet;
                                                                              deposit /
                                                                              withdraw not
                                                                              done

  T010        Verify Zama FHEVM version   P0          Done        T004        @zama-fhe/sdk
              and BNB testnet                                                 + react-sdk
                                                                              3.9.2; BSC
                                                                              testnet preset
                                                                              in use

  T011        Deploy/interact with        P0          In progress T010        Interacting
              confidential token example                                       with cUSDCMock
                                                                              via SDK in app;
                                                                              live testnet
                                                                              tx not yet
                                                                              evidenced

  T012        Prove encrypted comparison  P0          In progress T011        FHECounter
              contract                                                         increment /
                                                                              decrement tests
                                                                              pass vs local
                                                                              FHEVM mock;
                                                                              not deployed
                                                                              to BSC
                                                                              testnet

  T013        Select embedded wallet      P1          Deferred     T005        Deferred to
              provider or defer                                                V1.0 per
                                                                              ADR-001

  T014        Record architecture         P0          In progress T006,T010   ADR-001..008
              decisions                                                        recorded; open
                                                                              decisions remain
                                                                              in DECISIONS.md
  ---------------------------------------------------------------------------------------

## V0.5 --- Hackathon MVP

  --------------------------------------------------------------------------------------
  ID          Task                  Priority    Status      Depends on       Evidence /
                                                                             notes
  ----------- --------------------- ----------- ----------- ---------------- -----------
  T101        Implement wallet      P0          Done        T005             `WalletConnection`
              connection and                                                 + chain switch
              network switching                                               warnings

  T102        Implement public      P0          Done        T101             USDCMock
              token balance                                                   balance shown
                                                                              in
                                                                              `PublicTransferForm`

  T103        Implement public      P0          Done        T101             ERC-20
              token transfer                                                 `transfer` via
                                                                              wagmi on
                                                                              USDCMock;
                                                                              live tx
                                                                              pending
                                                                              funded
                                                                              wallet

  T104        Implement payment     P0          Done        T103             Signed request
              request lifecycle                                               schema v1 +
                                                                              onchain records
                                                                              via
                                                                              ActivityRegistry
                                                                              v7
                                                                              (`createRequest`/
                                                                              `attachPayer`/
                                                                              `markPaid`);
                                                                              `/pay` auto-marks
                                                                              paid

  T105        Implement             P0          Done        T104             `/pay?request=`
              payment-link                                                    resolves
              resolution                                                      encoded request

  T106        Implement QR          P0          Done        T105             QR generation
              generation and                                                 + native
              scanning                                                        BarcodeDetector
                                                                              scanner on
                                                                              `/pay`

  T107        Implement recipient   P0          Done        T103             Review UI at
              review/verification                                             `/pay`;
              UI                                                              signature
                                                                              verified;
                                                                              recipient +
                                                                              amount locked

  T108        Implement transaction P0          Done        T103             `/activity` +
              activity                                                        dashboard read
                                                                              exclusively
                                                                              from
                                                                              ActivityRegistry
                                                                              v6 entries —
                                                                              onchain only,
                                                                              no
                                                                              localStorage;
                                                                              receipt dialog
                                                                              + tx status

  T109        Implement Anoma       P0          In progress T009             `@bnpay/anoma`
              adapter                                                          package:
                                                                              SDK init,
                                                                              identity,
                                                                              balances,
                                                                              transfer via
                                                                              Heliax client;
                                                                              mainnet-only
                                                                              gate (chain 56)

  T110        Implement private     P0          Done        T109             `getAnomaBalances`
              balance view                                                    decrypts
                                                                              shielded
                                                                              balances;
                                                                              shown in
                                                                              shielded
                                                                              transfer UI

  T111        Implement shielded    P0          Not started T109
              deposit

  T112        Implement shielded    P0          In progress T109             `sendTransfer` +
              transfer                                                          `ShieldedTransfer`
                                                                              UI done;
                                                                              gated to BSC
                                                                              mainnet;
                                                                              live tx
                                                                              pending

  T113        Implement shielded    P0          Not started T109
              withdrawal

  T114        Implement authorized  P1          Not started T112
              private activity

  T115        Implement Zama        P0          In progress T011             Implemented in
              adapter                                                          `apps/web`
                                                                              (not yet a
                                                                              shared package);
                                                                              shield /
                                                                              transfer /
                                                                              balance

  T116        Implement encrypted   P0          Done        T115             `SpendingGuard`
              spending limit                                                 UI: encrypted
                                                                              limit via
                                                                              relayer +
                                                                              contract

  T117        Implement encrypted   P0          Done        T115             `checkSpend`
              payment amount                                                 encrypted
                                                                              amount +
                                                                              verdict

  T118        Implement FHE         P0          Done        T116,T117,T012   `ConfidentialSpendingGuard`
              comparison and                                                 deployed on
              enforced outcome                                                BSC testnet;
                                                                              verdict +
                                                                              consumeVerdict
                                                                              replay guard;
                                                                              settlement
                                                                              binding (B004)
                                                                              open

  T119        Implement authorized  P0          Done        T118             Verdict ebool
              decryption flow                                                 decrypts via
                                                                              `useDecryptValues`
                                                                              (owner ACL);
                                                                              implemented in
                                                                              `SpendingGuard`

  T120        Implement             P0          Done        T109,T115        Privacy-mode copy on
              privacy-mode                                                    dashboard card +
              explanation                                                    `/payments`;
                                                                              honest per-mode
                                                                              disclosures

  T121        Review events/logging P0          Not started T118
              for privacy leakage

  T122        Add                   P0          Not started T103,T112,T118
              error/loading/retry
              states

  T123        Responsive UI and     P1          Not started T101
              accessibility pass

  T124        End-to-end tests      P0          Not started T103,T112,T118

  T125        Deploy and verify     P0          Not started T124
              testnet app

  T126        Write setup and       P0          Not started T125
              architecture docs

  T127        Prepare demo and      P0          Not started T125,T126
              pitch video

  T128        Submit hackathon      P0          Not started T127
              entry
  --------------------------------------------------------------------------------------

## V1.0+

  -------------------------------------------------------------------------------------
  ID             Task                      Priority       Status         Target
  -------------- ------------------------- -------------- -------------- --------------
  T201           Integrate embedded        P1             Deferred       V1.0
                 self-custodial wallet

  T202           Test embedded wallet      P0             Deferred       V1.0
                 recovery

  T203           Add username/payment      P1             Deferred       V1.0
                 identity mapping

  T204           Add in-app notifications  P1             Deferred       V1.0

  T205           Implement scheduled       P1             Deferred       V1.0
                 payment contract

  T206           Implement                 P1             Deferred       V1.0
                 keeper/automation service

  T207           Add merchant payment page P1             Deferred       V1.0

  T208           Add merchant              P1             Deferred       V1.0
                 receipts/reconciliation

  T209           Add multi-recipient       P2             Deferred       V1.5
                 payments

  T210           Add P2P loan offer and    P2             Deferred       V2.0
                 escrow

  T211           Add repayment/default     P2             Deferred       V2.0
                 handling

  T212           Add subscriptions         P2             Deferred       V2.0

  T213           Add payroll/bulk          P2             Deferred       V2.0
                 disbursement
  -------------------------------------------------------------------------------------

## Blocker log

  -------------------------------------------------------------------------------------
  ID          Blocker      Impact       Owner       Resolution / next       Status
                                                    action
  ----------- ------------ ------------ ----------- ----------------------- -----------
  B001        Obtain Heliax Resolved   ---         Heliax backend /        Resolved
              credentials   (no                                indexer open
              for Anoma     longer                            2026-12-22
              backend,                                without
              indexer,                                credentials;
              Envio                                  official client
                                                       ported into
                                                       `packages/anoma`.
                                                       Remaining: BSC
                                                       testnet unsupported
                                                       (mainnet-only
                                                       gate)

  B002        Confirm Zama Resolved     ---         SDK 3.9.2 + BSC testnet Resolved
              supported    (deployed)              preset confirmed;
              version and                            ConfidentialSpending
              testnet                              Guard deployed to
                                                       BSC testnet
                                                       2026-12-21. Live
                                                       confidential tx
                                                       still needs funded
                                                       testnet wallet

  B003        Select       Deferred     TBD         External wallet first;   Open
              embedded     to V1.0                 revisit provider
              wallet                                 selection in V1.0

  B004        Define how   Accepted     ---         App-level/demo         Resolved
              FHE result   for MVP                   enforcement for V0.5   (ADR-010);
              authorizes                            per ADR-010;            contract
              settlement                            settlement binding     binding
                                                       deferred to V1.0       deferred
  -------------------------------------------------------------------------------------

## Weekly review questions

-   What was completed and what evidence proves it?
-   What is currently blocked?
-   Which P0 task is on the critical path?
-   Did any scope change affect the deadline?
-   Are any privacy claims stronger than the implemented behavior?
-   What must be done next?
