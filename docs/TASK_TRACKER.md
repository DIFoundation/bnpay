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
  T001        Create monorepo and         P0          Not started ---         
              workspace                                                       

  T002        Scaffold Next.js TypeScript P0          Not started T001        
              app                                                             

  T003        Configure BNB testnet RPC   P0          Not started T002        
              and chain                                                       

  T004        Configure Foundry and local P0          Not started T001        
              Anvil                                                           

  T005        Connect external EVM wallet P0          Not started T002        

  T006        Verify Anoma SDK            P0          Not started T002        
              package/version/runtime                                         

  T007        Verify Anoma                P0          Not started T006        
              endpoints/indexer/service                                       
              access                                                          

  T008        Prove Anoma keyring and Pay P0          Not started T006,T007   
              Address                                                         

  T009        Prove Anoma                 P0          Not started T008        
              deposit/transfer/withdraw                                       
              flow                                                            

  T010        Verify Zama FHEVM version   P0          Not started T004        
              and BNB testnet                                                 

  T011        Deploy/interact with        P0          Not started T010        
              confidential token example                                      

  T012        Prove encrypted comparison  P0          Not started T011        
              contract                                                        

  T013        Select embedded wallet      P1          Not started T005        
              provider or defer                                               

  T014        Record architecture         P0          Not started T006,T010   
              decisions                                                       
  ---------------------------------------------------------------------------------------

## V0.5 --- Hackathon MVP

  --------------------------------------------------------------------------------------
  ID          Task                  Priority    Status      Depends on       Evidence /
                                                                             notes
  ----------- --------------------- ----------- ----------- ---------------- -----------
  T101        Implement wallet      P0          Not started T005             
              connection and                                                 
              network switching                                              

  T102        Implement public      P0          Not started T101             
              token balance                                                  

  T103        Implement public      P0          Not started T101             
              token transfer                                                 

  T104        Implement payment     P0          Not started T103             
              request lifecycle                                              

  T105        Implement             P0          Not started T104             
              payment-link                                                   
              resolution                                                     

  T106        Implement QR          P0          Not started T105             
              generation and                                                 
              scanning                                                       

  T107        Implement recipient   P0          Not started T103             
              review/verification                                            
              UI                                                             

  T108        Implement transaction P0          Not started T103             
              activity                                                       

  T109        Implement Anoma       P0          Not started T009             
              adapter                                                        

  T110        Implement private     P0          Not started T109             
              balance view                                                   

  T111        Implement shielded    P0          Not started T109             
              deposit                                                        

  T112        Implement shielded    P0          Not started T109             
              transfer                                                       

  T113        Implement shielded    P0          Not started T109             
              withdrawal                                                     

  T114        Implement authorized  P1          Not started T112             
              private activity                                               

  T115        Implement Zama        P0          Not started T011             
              adapter                                                        

  T116        Implement encrypted   P0          Not started T115             
              spending limit                                                 

  T117        Implement encrypted   P0          Not started T115             
              payment amount                                                 

  T118        Implement FHE         P0          Not started T116,T117,T012   
              comparison and                                                 
              enforced outcome                                               

  T119        Implement authorized  P0          Not started T118             
              decryption flow                                                

  T120        Implement             P0          Not started T109,T115        
              privacy-mode                                                   
              explanation                                                    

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
  B001        Confirm      Blocks       TBD         Run SDK integration     Open
              Anoma        private                  spike                   
              service      payment                                          
              endpoints                                                     
              and access                                                    

  B002        Confirm Zama Blocks FHE   TBD         Validate official docs  Open
              supported                             and examples            
              version and                                                   
              testnet                                                       
              addresses                                                     

  B003        Select       Blocks       TBD         Compare                 Open
              embedded     embedded                 self-custody/recovery   
              wallet       onboarding               and SDK compatibility   
              provider     only                                             

  B004        Define how   Blocks       TBD         Design contract binding Open
              FHE result   secure                   and test                
              authorizes   end-to-end                                       
              settlement   guard                                            
  -------------------------------------------------------------------------------------

## Weekly review questions

-   What was completed and what evidence proves it?
-   What is currently blocked?
-   Which P0 task is on the critical path?
-   Did any scope change affect the deadline?
-   Are any privacy claims stronger than the implemented behavior?
-   What must be done next?
