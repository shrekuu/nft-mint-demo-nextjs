import { providers } from 'ethers';
import * as React from 'react';
import { useWalletClient, type WalletClient } from 'wagmi';

export function walletClientToSigner(walletClient: WalletClient, chainId?: number, chainName?: string) {
  const { account, chain, transport } = walletClient;
  const network = {
    chainId: chainId || chain.id,
    name: chainName || chain.name,
    // No chain in walletClient. Since this is optional, pass in chainId and chainName instead.
    // ensAddress: chain.contracts?.ensRegistry?.address,
  };
  const provider = new providers.Web3Provider(transport, network);
  const signer = provider.getSigner(account.address);
  return signer;
}

/** Hook to convert a viem Wallet Client to an ethers.js Signer. */
export function useEthersSigner({ chainId }: { chainId?: number } = {}) {
  const { data: walletClient } = useWalletClient({ chainId });
  return React.useMemo(() => (walletClient ? walletClientToSigner(walletClient) : undefined), [walletClient]);
}
