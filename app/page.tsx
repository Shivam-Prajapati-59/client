"use client";
import { useEffect } from "react";
import { useWallet } from "../hooks/useWallet";
import { useCounter } from "../hooks/useCounter";
import { COUNTER_ADDRESS } from "@/lib/contract";

export default function CounterApp() {
  const wallet = useWallet();
  const counter = useCounter();

  useEffect(() => {
    counter.fetchCount();
  }, [counter.fetchCount]);

  const handleTransaction = async (operation: () => Promise<void>) => {
    if (!wallet.connected) {
      return;
    }
    await operation();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              Counter DApp
            </h1>
            <p className="text-gray-600">
              Interact with your smart contract on the blockchain
            </p>
          </div>

          {/* Wallet Connection Section */}
          <div className="mb-8 p-4 bg-gray-50 rounded-lg">
            {!wallet.connected ? (
              <div className="text-center">
                <p className="text-gray-600 mb-4">
                  Connect your wallet to interact with the contract
                </p>
                <button
                  onClick={wallet.connect}
                  disabled={wallet.loading}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium px-6 py-3 rounded-lg transition duration-200"
                >
                  {wallet.loading ? "Connecting..." : "Connect Wallet"}
                </button>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-green-600 font-medium mb-2">
                  ✅ Wallet Connected
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  {wallet.account.slice(0, 6)}...{wallet.account.slice(-4)}
                </p>
                {wallet.chainId !== 31337 && (
                  <div className="mt-2">
                    <p className="text-yellow-600 text-sm mb-2">
                      ⚠️ Please switch to Hardhat local network
                    </p>
                    <button
                      onClick={wallet.switchNetwork}
                      className="bg-yellow-600 hover:bg-yellow-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition duration-200"
                    >
                      Switch Network
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Counter Display */}
          <div className="text-center mb-8">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-8 rounded-xl">
              <h2 className="text-2xl font-semibold mb-2">Current Count</h2>
              <div className="text-6xl font-bold">{counter.count}</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <button
              onClick={() => handleTransaction(counter.increment)}
              disabled={counter.loading || !wallet.connected}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium px-6 py-4 rounded-lg transition duration-200 text-lg"
            >
              {counter.loading ? "Processing..." : "Increment (+1)"}
            </button>
            <button
              onClick={() => handleTransaction(counter.decrement)}
              disabled={counter.loading || !wallet.connected}
              className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-medium px-6 py-4 rounded-lg transition duration-200 text-lg"
            >
              {counter.loading ? "Processing..." : "Decrement (-1)"}
            </button>
            <button
              onClick={() => handleTransaction(counter.reset)}
              disabled={counter.loading || !wallet.connected}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-medium px-6 py-4 rounded-lg transition duration-200 text-lg"
            >
              {counter.loading ? "Processing..." : "Reset (0)"}
            </button>
          </div>

          {/* Refresh Button */}
          <div className="text-center mb-6">
            <button
              onClick={counter.fetchCount}
              disabled={counter.loading}
              className="bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white font-medium px-6 py-2 rounded-lg transition duration-200"
            >
              🔄 Refresh Count
            </button>
          </div>

          {/* Status Messages */}
          {counter.loading && (
            <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-4">
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-700 mr-2"></div>
                Transaction in progress... Please wait for confirmation.
              </div>
            </div>
          )}

          {(counter.error || wallet.error) && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              <strong>Error:</strong> {counter.error || wallet.error}
            </div>
          )}

          {counter.txHash && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
              <strong>Transaction Hash:</strong>
              <code className="ml-2 text-sm break-all">{counter.txHash}</code>
            </div>
          )}

          {/* Instructions */}
          <div className="mt-8 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">How to use:</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>1. Connect your MetaMask wallet</li>
              <li>
                2. Make sure you're connected to the Hardhat local network
                (Chain ID: 31337)
              </li>
              <li>
                3. Use the buttons to increment, decrement, or reset the counter
              </li>
              <li>
                4. Each transaction will require confirmation in your wallet
              </li>
              <li>
                5. Wait for transaction confirmation before performing another
                action
              </li>
            </ul>
          </div>

          {/* Contract Info */}
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">Contract Info:</h3>
            <p className="text-xs text-gray-600 break-all">
              <strong>Address:</strong>{" "}
              {/* You'll need to add your deployed contract address */}
              {COUNTER_ADDRESS}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
