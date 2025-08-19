import { useState, useEffect } from "react";
import { getContract } from "../utils/ether";

interface Transaction {
  hash: string;
  operation: string;
  timestamp: Date;
  blockNumber: number;
}

export default function TransactionHistory() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const setupEventListeners = async () => {
      try {
        setLoading(true);
        const contract = await getContract();

        // Listen for events (you would need to add events to your smart contract)
        // This is a placeholder for when you add events to the Counter contract

        // contract.on("CounterIncremented", (newValue, event) => {
        //   addTransaction(event.transactionHash, "Increment", event.blockNumber);
        // });

        // contract.on("CounterDecremented", (newValue, event) => {
        //   addTransaction(event.transactionHash, "Decrement", event.blockNumber);
        // });

        // contract.on("CounterReset", (event) => {
        //   addTransaction(event.transactionHash, "Reset", event.blockNumber);
        // });
      } catch (error) {
        console.error("Error setting up event listeners:", error);
      } finally {
        setLoading(false);
      }
    };

    setupEventListeners();
  }, []);

  const addTransaction = (
    hash: string,
    operation: string,
    blockNumber: number
  ) => {
    const newTransaction: Transaction = {
      hash,
      operation,
      timestamp: new Date(),
      blockNumber,
    };

    setTransactions((prev) => [newTransaction, ...prev].slice(0, 10)); // Keep last 10 transactions
  };

  if (!transactions.length && !loading) {
    return (
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-semibold text-gray-800 mb-2">
          Recent Transactions
        </h3>
        <p className="text-gray-600 text-sm">
          No transactions yet. Start interacting with the contract!
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8 p-4 bg-gray-50 rounded-lg">
      <h3 className="font-semibold text-gray-800 mb-4">Recent Transactions</h3>
      {loading ? (
        <p className="text-gray-600">Loading transactions...</p>
      ) : (
        <div className="space-y-2">
          {transactions.map((tx, index) => (
            <div key={index} className="bg-white p-3 rounded border">
              <div className="flex justify-between items-start">
                <div>
                  <span
                    className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                      tx.operation === "Increment"
                        ? "bg-green-100 text-green-800"
                        : tx.operation === "Decrement"
                        ? "bg-red-100 text-red-800"
                        : "bg-purple-100 text-purple-800"
                    }`}
                  >
                    {tx.operation}
                  </span>
                  <p className="text-xs text-gray-600 mt-1">
                    Block: {tx.blockNumber}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-600">
                    {tx.timestamp.toLocaleTimeString()}
                  </p>
                  <p className="text-xs text-gray-600 font-mono">
                    {tx.hash.slice(0, 8)}...{tx.hash.slice(-6)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
