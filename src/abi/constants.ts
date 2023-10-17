import { lineaTestnet, polygonMumbai } from 'wagmi/chains';
import dingningNftContractAbi3 from './dingning-nft-contract-abi-3.json';

export default {
  availableChains: [polygonMumbai, lineaTestnet],
  contracts: [
    {
      chainId: polygonMumbai.id,
      abi: dingningNftContractAbi3,
      address: '0xD4743E89C320C6007BF9F7c5CA5D79F75a34bCcc',
    },
    {
      chainId: lineaTestnet.id,
      abi: dingningNftContractAbi3,
      address: '0x3F21abAbb6cEa2f92d2b95f449fB98fe1C65d6AA',
    },
  ],
};

export type TSelectedContract = {
  chainId: number;
  abi: any;
  address: string;
};
