import { ethers } from "ethers";
import { COUNTER_ABI, COUNTER_ADDRESS } from "../lib/contract";

declare global {
  interface Window {
    ethereum?: any;
  }
}

export const CONTRACT_ADDRESS = COUNTER_ADDRESS;
export const CONTRACT_ABI = COUNTER_ABI;
export const RPC_URL = "http://127.0.0.1:8545"; // Or testnet RPC

export const getProvider = () => {
  return new ethers.JsonRpcProvider(RPC_URL);
};

export const getSigner = async () => {
  if (typeof window !== "undefined" && window.ethereum) {
    try {
      await window.ethereum.request({ method: "eth_requestAccounts" });
      const provider = new ethers.BrowserProvider(window.ethereum);
      return provider.getSigner();
    } catch (error: any) {
      if (error.code === 4001) {
        throw new Error("User rejected the request to connect wallet");
      }
      throw new Error("Failed to connect to wallet: " + error.message);
    }
  }
  throw new Error("No Ethereum wallet detected. Install MetaMask.");
};

export const getContract = async (withSigner = false) => {
  try {
    if (withSigner) {
      const signer = await getSigner();
      return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
    } else {
      const provider = getProvider();
      return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
    }
  } catch (error: any) {
    throw new Error("Failed to initialize contract: " + error.message);
  }
};

// Helper function to format address
export const formatAddress = (address: string) => {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

// Helper function to check if wallet is connected
export const isWalletConnected = async () => {
  if (typeof window !== "undefined" && window.ethereum) {
    const accounts = await window.ethereum.request({ method: "eth_accounts" });
    return accounts.length > 0;
  }
  return false;
};

// Helper function to get current network
export const getCurrentNetwork = async () => {
  if (typeof window !== "undefined" && window.ethereum) {
    const chainId = await window.ethereum.request({ method: "eth_chainId" });
    return parseInt(chainId, 16);
  }
  return null;
};

// Helper function to switch to local network
export const switchToLocalNetwork = async () => {
  if (typeof window !== "undefined" && window.ethereum) {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0x7A69" }], // 31337 in hex (Hardhat local network)
      });
    } catch (error: any) {
      if (error.code === 4902) {
        // Chain not added to wallet
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: "0x7A69",
              chainName: "Hardhat Local",
              nativeCurrency: {
                name: "Ethereum",
                symbol: "ETH",
                decimals: 18,
              },
              rpcUrls: ["http://127.0.0.1:8545"],
            },
          ],
        });
      }
    }
  }
};
