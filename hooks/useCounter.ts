import { useState, useCallback } from "react";
import { getContract } from "../utils/ether";

export interface ContractState {
  count: number;
  loading: boolean;
  error: string;
  txHash: string;
}

export const useCounter = () => {
  const [state, setState] = useState<ContractState>({
    count: 0,
    loading: false,
    error: "",
    txHash: "",
  });

  const updateState = useCallback((updates: Partial<ContractState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const fetchCount = useCallback(async () => {
    try {
      updateState({ error: "" });
      console.log("Fetching count...");

      const contract = await getContract();
      console.log("Contract:", contract);
      console.log("Contract address:", contract.target);

      console.log("Calling getCount()...");
      const currentCount = await contract.getCount();
      console.log("Raw count result:", currentCount);
      console.log("Current Count:", currentCount.toString());
      updateState({ count: Number(currentCount) });
    } catch (err: any) {
      console.error("Error fetching count:", err);
      updateState({ error: "Error fetching count: " + err.message });
    }
  }, [updateState]);

  const executeTransaction = useCallback(
    async (operation: () => Promise<any>, operationName: string) => {
      updateState({ loading: true, error: "", txHash: "" });
      try {
        const tx = await operation();
        updateState({ txHash: tx.hash });
        await tx.wait();
        await fetchCount();
      } catch (err: any) {
        updateState({ error: `Error ${operationName}: ${err.message}` });
      } finally {
        updateState({ loading: false });
      }
    },
    [updateState, fetchCount]
  );

  const increment = useCallback(async () => {
    const contract = await getContract(true);
    return executeTransaction(() => contract.increment(), "incrementing");
  }, [executeTransaction]);

  const decrement = useCallback(async () => {
    const contract = await getContract(true);
    return executeTransaction(() => contract.decrement(), "decrementing");
  }, [executeTransaction]);

  const reset = useCallback(async () => {
    const contract = await getContract(true);
    return executeTransaction(() => contract.reset(), "resetting");
  }, [executeTransaction]);

  return {
    ...state,
    fetchCount,
    increment,
    decrement,
    reset,
  };
};
