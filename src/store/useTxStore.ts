import type {} from '@redux-devtools/extension'; // required for devtools typing
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

type TTx = { chainId: number; hash: string };

const useTxStore = create<{
  txs: TTx[];
  add: (tx: TTx) => void;
}>()(
  devtools(
    persist(
      (set) => ({
        txs: [],
        add: (tx) => set((state) => ({ txs: [tx, ...state.txs] })),
      }),
      {
        name: 'tx-storage',
      }
    )
  )
);

export default useTxStore;
