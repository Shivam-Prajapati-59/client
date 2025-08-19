import { useState, useEffect, useCallback } from "react";
import {
  isWalletConnected,
  getCurrentNetwork,
  switchToLocalNetwork,
} from "../utils/ether";

export interface WalletState {
  connected: boolean;
  account: string;
  loading: boolean;
  error: string;
  chainId: number | null;
}

export const useWallet = () => {
  const [state, setState] = useState<WalletState>({
    connected: false,
    account: "",
    loading: false,
    error: "",
    chainId: null,
  });

  const updateState = useCallback((updates: Partial<WalletState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const checkConnection = useCallback(async () => {
    try {
      if (typeof window !== "undefined" && window.ethereum) {
        const accounts = await window.ethereum.request({
          method: "eth_accounts",
        });
        const chainId = await getCurrentNetwork();

        if (accounts.length > 0) {
          updateState({
            connected: true,
            account: accounts[0],
            chainId,
            error: "",
          });
        }
      }
    } catch (err: any) {
      updateState({
        error: "Error checking wallet connection: " + err.message,
      });
    }
  }, [updateState]);

  const connect = useCallback(async () => {
    updateState({ loading: true, error: "" });
    try {
      if (typeof window !== "undefined" && window.ethereum) {
        const accounts = await window.ethereum.request({
          method: "eth_requestAccounts",
        });
        const chainId = await getCurrentNetwork();

        updateState({
          connected: true,
          account: accounts[0],
          chainId,
          loading: false,
        });
      } else {
        updateState({
          error: "Please install MetaMask to interact with the contract",
          loading: false,
        });
      }
    } catch (err: any) {
      updateState({
        error: "Error connecting wallet: " + err.message,
        loading: false,
      });
    }
  }, [updateState]);

  const switchNetwork = useCallback(async () => {
    try {
      await switchToLocalNetwork();
      const chainId = await getCurrentNetwork();
      updateState({ chainId, error: "" });
    } catch (err: any) {
      updateState({ error: "Error switching network: " + err.message });
    }
  }, [updateState]);

  useEffect(() => {
    checkConnection();

    // Listen for account changes
    if (typeof window !== "undefined" && window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          updateState({
            connected: false,
            account: "",
            error: "",
          });
        } else {
          updateState({
            connected: true,
            account: accounts[0],
            error: "",
          });
        }
      };

      const handleChainChanged = (chainId: string) => {
        updateState({ chainId: parseInt(chainId, 16) });
      };

      window.ethereum.on("accountsChanged", handleAccountsChanged);
      window.ethereum.on("chainChanged", handleChainChanged);

      return () => {
        window.ethereum.removeListener(
          "accountsChanged",
          handleAccountsChanged
        );
        window.ethereum.removeListener("chainChanged", handleChainChanged);
      };
    }
  }, [checkConnection, updateState]);

  return {
    ...state,
    connect,
    switchNetwork,
    disconnect: () => updateState({ connected: false, account: "", error: "" }),
  };
};
