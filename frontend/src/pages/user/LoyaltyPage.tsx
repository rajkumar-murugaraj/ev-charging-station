import { useState } from 'react';
import { GiftIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { useLoyaltyAccount, useLoyaltyTransactions, useRedeemPoints } from '../../hooks/useLoyalty';
import Spinner from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

const tierColors: Record<string, string> = { BRONZE: 'from-amber-600 to-amber-400', SILVER: 'from-gray-400 to-gray-300', GOLD: 'from-yellow-500 to-yellow-300', PLATINUM: 'from-purple-600 to-purple-400' };

export default function LoyaltyPage() {
  const { data: account, isLoading } = useLoyaltyAccount();
  const [txPage, setTxPage] = useState(0);
  const { data: txData } = useLoyaltyTransactions(txPage);
  const redeem = useRedeemPoints();
  const [redeemAmount, setRedeemAmount] = useState(100);

  if (isLoading) return <div className="flex justify-center py-20"><Spinner /></div>;
  if (!account) return null;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center gap-3 mb-6 animate-fade-in-up">
        <GiftIcon className="h-7 w-7 text-purple-600" />
        <h1 className="text-2xl font-bold text-gray-900">Loyalty & Rewards</h1>
      </div>

      <div className={`bg-gradient-to-br ${tierColors[account.tier] || 'from-gray-600 to-gray-400'} rounded-2xl p-6 text-white mb-6 animate-fade-in-up animate-stagger-1`}>
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm opacity-80">Your Tier</p>
            <h2 className="text-3xl font-bold">{account.tier}</h2>
          </div>
          <SparklesIcon className="h-10 w-10 opacity-50" />
        </div>
        <div className="mt-6">
          <p className="text-4xl font-bold">{account.pointsBalance.toLocaleString()}</p>
          <p className="text-sm opacity-80">Available Points</p>
        </div>
        {account.nextTierPoints > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-xs opacity-80 mb-1">
              <span>Progress to {account.nextTierName}</span>
              <span>{account.nextTierPoints} pts to go</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full">
              <div className="h-full bg-white/60 rounded-full" style={{ width: `${Math.min(100, (account.lifetimePoints / (account.lifetimePoints + account.nextTierPoints)) * 100)}%` }} />
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6 animate-fade-in-up animate-stagger-2">
        <h3 className="font-semibold mb-4">Redeem Points</h3>
        <div className="flex gap-3">
          <input type="number" min={10} max={account.pointsBalance} value={redeemAmount} onChange={e => setRedeemAmount(Number(e.target.value))}
            className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
          <button onClick={() => redeem.mutate(redeemAmount, { onSuccess: (d) => toast.success(`Redeemed! ${d.remainingPoints} points remaining`) })}
            disabled={redeem.isPending || redeemAmount > account.pointsBalance}
            className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-sm hover:bg-emerald-700 disabled:opacity-50">
            Redeem
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2">10 points = {'\u20B9'}1 discount</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 animate-fade-in-up animate-stagger-3">
        <h3 className="font-semibold mb-4">Transaction History</h3>
        {txData?.content?.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">No transactions yet.</p>
        ) : (
          <div className="space-y-3">
            {txData?.content?.map(tx => (
              <div key={tx.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm text-gray-900">{tx.description}</p>
                  <p className="text-xs text-gray-500">{new Date(tx.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`font-semibold text-sm ${tx.points > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {tx.points > 0 ? '+' : ''}{tx.points}
                </span>
              </div>
            ))}
          </div>
        )}
        {txData && txData.totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-4">
            <button onClick={() => setTxPage(p => Math.max(0, p - 1))} disabled={txPage === 0} className="px-3 py-1 rounded-lg border text-xs disabled:opacity-50">Prev</button>
            <button onClick={() => setTxPage(p => p + 1)} disabled={txPage >= txData.totalPages - 1} className="px-3 py-1 rounded-lg border text-xs disabled:opacity-50">Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
