export type WalletKind = "external" | "embedded";

export interface WalletAccount {
  address: `0x${string}`;
  chainId: number;
  kind: WalletKind;
}

export interface WalletAdapter {
  readonly kind: WalletKind;
  connect(): Promise<WalletAccount>;
  disconnect(): Promise<void>;
  getAccount(): Promise<WalletAccount | null>;
  signMessage(message: string): Promise<`0x${string}`>;
}
