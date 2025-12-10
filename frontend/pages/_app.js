import '../styles/globals.css';
import { WagmiConfig, createConfig, configureChains } from 'wagmi';
import { avalanche, avalancheFuji } from 'wagmi/chains';
import { publicProvider } from 'wagmi/providers/public';
import { RainbowKitProvider, getDefaultWallets } from '@rainbow-me/rainbowkit';
import '@rainbow-me/rainbowkit/styles.css';

const avalancheMainnet = {
  id: 43114,
  name: 'Avalanche C-Chain',
  network: 'avalanche',
  nativeCurrency: { name: 'AVAX', symbol: 'AVAX', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://api.avax.network/ext/bc/C/rpc'] },
    public: { http: ['https://api.avax.network/ext/bc/C/rpc'] }
  },
  blockExplorers: {
    default: { name: 'Snowtrace', url: 'https://subnets.avax.network/c-chain' }
  }
};

const avalancheFujiTestnet = {
  id: 43113,
  name: 'Avalanche Fuji C-Chain',
  network: 'avalanche-fuji',
  nativeCurrency: { name: 'AVAX', symbol: 'AVAX', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://api.avax-test.network/ext/bc/C/rpc'] },
    public: { http: ['https://api.avax-test.network/ext/bc/C/rpc'] }
  },
  blockExplorers: {
    default: { name: 'Snowtrace', url: 'https://subnets-test.avax.network/c-chain' }
  },
  testnet: true
};

const { chains, publicClient } = configureChains(
  [avalancheMainnet, avalancheFujiTestnet],
  [publicProvider()]
);

const { connectors } = getDefaultWallets({
  appName: 'DBWD Protocol',
  projectId: process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID || 'demo',
  chains
});

const wagmiConfig = createConfig({
  autoConnect: true,
  connectors,
  publicClient
});

export default function App({ Component, pageProps }) {
  return (
    <WagmiConfig config={wagmiConfig}>
      <RainbowKitProvider chains={chains}>
        <Component {...pageProps} />
      </RainbowKitProvider>
    </WagmiConfig>
  );
}
