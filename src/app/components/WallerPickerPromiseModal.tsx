'use client';

import utils from '@/utils/utils';
import NiceModal, { antdModal, useModal } from '@ebay/nice-modal-react';
import { Modal } from 'antd';
import { useConnect } from 'wagmi';

export const walletNameEnum = {
  metamask: 'MetaMask',
  okx: 'OKX Wallet',
} as const;

export type TWalletName = 'MetaMask' | 'OKX Wallet';

export default NiceModal.create(function WalletPickerPromiseModal({ selectedChainId }: { selectedChainId: number }) {
  const modal = useModal();
  const { connectAsync, connectors, isLoading } = useConnect();

  const onCancel = (message = 'Please choose a wallet.') => {
    console.log('user closed wallet select modal');
    modal.reject({
      friendly: true,
      silent: true,
      code: 1,
      message,
    });
    modal.hide();
  };

  const onClickBtnWallet = async (selectedWalletName: TWalletName) => {
    try {
      const connector = connectors.find((e) => e.ready && e.name === selectedWalletName);

      if (!connector) {
        utils.showErrorToast(`Please install ${selectedWalletName} first.`);
        return;
      }

      const publicClient = await connectAsync({
        chainId: selectedChainId,
        connector,
      });
      console.log('publicClient', publicClient);
      modal.resolve(selectedWalletName);
      modal.hide();
    } catch (err) {
      // @ts-ignore
      utils.showErrorToast(`Error! Failed to connect to wallet. ${err?.details || err?.message}`);
    }
  };

  return (
    <Modal title="Select Wallet" {...antdModal(modal)} footer={null} onCancel={() => onCancel()}>
      <div className="py-2">Select the wallet to connect.</div>
      <div className="flex justify-between space-x-2">
        <div className="space-x-2">
          <button className="btn btn-primary" onClick={() => onClickBtnWallet(walletNameEnum.metamask)} disabled={isLoading}>
            {walletNameEnum.metamask}
          </button>
          <button className="btn btn-primary" onClick={() => onClickBtnWallet(walletNameEnum.okx)} disabled={isLoading}>
            {walletNameEnum.okx}
          </button>
        </div>
      </div>
    </Modal>
  );
});
