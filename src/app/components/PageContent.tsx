'use client';

import constants, { TSelectedContract } from '@/abi/constants';
import useTxStore from '@/store/useTxStore';
import utils from '@/utils/utils';
import NiceModal from '@ebay/nice-modal-react';
import clsx from 'clsx';
import { ethers } from 'ethers';
import { useEffect, useState } from 'react';
import { WalletClient, useAccount } from 'wagmi';
import { waitForTransaction } from 'wagmi/actions';
import WalletPickerPromiseModal from './WallerPickerPromiseModal';

export default function PageContent() {
  const [selectNftContract, setSelectedNftContract] = useState<TSelectedContract>(constants.contracts[0]);
  const { address, connector: activeConnector, isConnected } = useAccount();
  const [selectedChainId, setSelectedChainId] = useState<number>(constants.availableChains[0].id);
  const [loading, setLoading] = useState<boolean>(false);
  const [continueMinting, setContinueMinting] = useState<boolean>(false);

  const txStore = useTxStore();

  useEffect(() => {
    console.log('selectedChainId', selectedChainId);
    if (selectedChainId) {
      const chain = constants.availableChains.find((e) => e.id === selectedChainId);
      if (chain) {
        setSelectedNftContract(constants.contracts.find((e) => e.chainId === selectedChainId) as TSelectedContract);
      }
    }
  }, [selectedChainId]);

  const onClickBtnMintNft = async () => {
    setLoading(true);
    try {
      if (!isConnected) {
        console.log('not connected, connect and switch chain; add chain(network) if needed');
        await NiceModal.show(WalletPickerPromiseModal, {
          selectedChainId,
        });
        setContinueMinting(true);
        return;
      }

      if (activeConnector?.getChainId && activeConnector?.switchChain) {
        const walletChain = await activeConnector?.getChainId();
        console.log('walletChain', walletChain);
        console.log('selectedChainId', selectedChainId);
        if (walletChain !== selectedChainId) {
          console.log('switching chain...');
          await activeConnector.switchChain(selectedChainId);
        }
        setContinueMinting(true);
      }
    } catch (err: any) {
      console.log('connectAsync err:', err);
      utils.showErrorToast(`Error connecting wallet. ${err?.details || err?.message}`);
      setLoading(false);
      setContinueMinting(false);
    }
  };

  const mintNft = async () => {
    console.log('minting NFT...');
    console.log('selectNftContract', selectNftContract);

    try {
      utils.showInfoToast('Minting your NFT...');

      const walletClient = (await activeConnector?.getWalletClient({ chainId: selectedChainId })) as WalletClient;
      const wagmiProvider = await activeConnector?.getProvider();
      const web3Provider = new ethers.providers.Web3Provider(wagmiProvider);

      const nftContract = new ethers.Contract(selectNftContract.address, selectNftContract.abi, web3Provider);
      console.log('nftContract', nftContract);

      // const txHash = await walletClient.sendTransaction(txParams)

      // bond tx
      // const minTx = await nftContract.populateTransaction.safeMint(address);

      // dingning tx
      const minTx = await nftContract.populateTransaction.claim();
      console.log('minTx', minTx);

      const txParams = {
        to: selectNftContract?.address,
        data: minTx.data,
      };

      console.log('txParams', txParams);

      // send mint nft transaction
      // @ts-ignore
      const txHash = await walletClient.sendTransaction(txParams);

      console.log('txHash', txHash);

      const receipt = await waitForTransaction({
        chainId: selectedChainId,
        hash: txHash,
      });

      console.log('receipt', receipt);

      txStore.add({
        chainId: selectedChainId,
        hash: txHash,
      });

      utils.showSuccessToast(`Success! Here is your transaction:${receipt.transactionHash} `);

      setLoading(false);
    } catch (err: any) {
      console.log('mintNFT err', err);

      if (!err?.silent) {
        // @ts-ignore
        utils.showErrorToast(`Error! Failed to mint NFT. ${err?.details || err?.message}`);
      }
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isConnected && address && continueMinting) {
      mintNft();
      setContinueMinting(false);
    }
  }, [continueMinting]);

  useEffect(() => {
    console.log('connected', isConnected);
  }, []);

  return (
    <main className="mx-auto max-w-4xl px-4">
      <header className="">
        <h1 className="border-b-blue-100 py-4 text-5xl font-bold">NFT Mint Demo</h1>
        <div className="text-sm text-neutral-400">Click one button to mint NFT on Polygon Mumbai or Linea Goerli Testnet.</div>
        <hr />
      </header>

      <div className="my-2 space-x-2 bg-slate-50">
        <div className="rounded border-b border-b-blue-100 p-4">
          <h1>select chain:</h1>
          <div className="my-2 space-x-2">
            <div className="flex flex-wrap items-center gap-4">
              {constants.availableChains.map((chain) => (
                <label className="flex cursor-pointer items-center gap-4" key={chain.id}>
                  <input
                    onClick={() => setSelectedChainId(chain.id)}
                    className="radio checked:bg-sky-600"
                    type="radio"
                    name="options"
                    aria-label={chain.name}
                    value={chain.id}
                    defaultChecked={chain.id === selectedChainId}
                  />
                  <span className="label-text">{chain.name}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded border-b border-b-blue-100 p-4">
          <h1>active contract:</h1>
          <div className="my-2 space-x-2">
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={`${constants.availableChains.find((m) => m.id === selectedChainId)?.blockExplorers.default
                  .url}/address/${constants.contracts.find((e) => e.chainId === selectedChainId)?.address}`}
                target="_blank"
                className="text-sky-600"
              >
                {`${constants.availableChains.find((m) => m.id === selectedChainId)?.blockExplorers.default.url}/address/${constants.contracts.find(
                  (e) => e.chainId === selectedChainId
                )?.address}`}
              </a>
            </div>
          </div>
        </div>

        <div className="space-x-2 p-4">
          <button onClick={onClickBtnMintNft} className={clsx('btn btn-primary')} disabled={loading}>
            {loading ? <span className="loading loading-spinner"></span> : null}
            Mint NFT
          </button>
        </div>
      </div>

      <div className="bd1 rounded bg-neutral-50 p-4">
        <div>Active connector name: {activeConnector?.name}</div>
        <div>Selected wallet address: {address}</div>
        <div>Selected chain id: {selectedChainId}</div>
      </div>

      <div className="my-4 rounded bg-neutral-50 p-4">
        <div>
          {address ? (
            <a href={`https://testnets.opensea.io/${address}`} target="_blank" className="text-sky-600">
              https://testnets.opensea.io/{address}
            </a>
          ) : null}

          <div className="py-2">
            <p className="text-sm text-neutral-400">* Opensea does not scan NFTs from Linea goerli Testnet.</p>
          </div>
        </div>
      </div>

      <div className="my-4 rounded bg-neutral-50 p-4">
        <h3 className="text-lg font-semibold">Transactions(stored locally in your browser):</h3>
        <div>
          {txStore.txs.map((e) => (
            <div key={e.hash}>
              <a
                href={`${constants.availableChains.find((m) => m.id === e.chainId)?.blockExplorers.default.url}/tx/${e.hash}`}
                target="_blank"
                className="text-sky-600"
              >
                {constants.availableChains.find((m) => m.id === e.chainId)?.blockExplorers.default.name}: {e.hash}
              </a>
            </div>
          ))}
        </div>
      </div>

      <div className="my-4 rounded bg-neutral-50 p-4">
        <h3 className="text-lg font-semibold">Help:</h3>
        <div>
          Get some test MATIC from {` `}
          <a href="https://mumbaifaucet.com" target="_blank" className="text-sky-600">
            https://mumbaifaucet.com
          </a>
          {` `} for Polygon Mumbai.
        </div>
        <div>
          Get some test ETH from {` `}
          <a href="https://www.infura.io/faucet/linea" target="_blank" className="text-sky-600">
            https://www.infura.io/faucet/linea
          </a>
          {` `} for Linea Goerli Testnet.
        </div>
      </div>
    </main>
  );
}
