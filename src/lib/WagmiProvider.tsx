'use client';

import { ReactNode } from 'react';
import { arbitrum, linea, mainnet, optimism, polygon, sepolia } from 'viem/chains';
import { WagmiConfig, configureChains, createConfig } from 'wagmi';
import { lineaTestnet, polygonMumbai } from 'wagmi/chains';
import { InjectedConnector } from 'wagmi/connectors/injected';
import { MetaMaskConnector } from 'wagmi/connectors/metaMask';
import { publicProvider } from 'wagmi/providers/public';

const { chains, publicClient, webSocketPublicClient } = configureChains(
  // 2023-06, achievement attestation service:
  // PROD: arbitrum
  // DEV: arbitrum, mainnet, sepolia

  // 2023-10, NFT minting service:
  // PROD: linea, optimism, arbitrum, polygon
  // DEV: polygonMumbai, LineaTestnet
  [arbitrum, mainnet, sepolia, linea, optimism, polygon, polygonMumbai, lineaTestnet],
  [publicProvider()]
);

const config = createConfig({
  autoConnect: true,
  publicClient,
  webSocketPublicClient,
  connectors: [
    new MetaMaskConnector({ chains }),
    new InjectedConnector({
      chains,
      options: {
        name: 'OKX Wallet',
        // @ts-ignore
        getProvider: () => (typeof window !== 'undefined' ? window.okxwallet : undefined),
      },
    }),
  ],
});

export default function WagmiProvider({ children }: { children: ReactNode }) {
  return <WagmiConfig config={config}>{children}</WagmiConfig>;
}
