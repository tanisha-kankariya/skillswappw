import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getMemberLedger } from '../engine/skillswapEngine';
import { formatDateTime } from '../utils/formatters';
import { DigitalCoin, AnimatedCounter } from './DigitalCoin';

export const WalletView: React.FC = () => {
  const { state, activeMember, activeBalance, pushToast } = useApp();

  const ledger = getMemberLedger(state, activeMember.id);
  const netDelta = ledger.reduce((acc, tx) => acc + tx.amount, 0);
  const totalEarned = ledger
    .filter((tx) => tx.type === 'MENTOR_EARNING')
    .reduce((acc, tx) => acc + tx.amount, 0);
  const totalSpent = ledger
    .filter((tx) => tx.type === 'BOOKING_DEBIT')
    .reduce((acc, tx) => acc + Math.abs(tx.amount), 0);
  const totalRefunded = ledger
    .filter((tx) => tx.type === 'CANCELLATION_REFUND')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const exportCsv = () => {
    const headers = [
      'Transaction ID',
      'Date',
      'Type',
      'Amount',
      'Booking Ref',
      'Skill',
      'Note',
    ];
    const rows = ledger.map((tx) => [
      tx.id,
      new Date(tx.timestamp).toISOString(),
      tx.type,
      String(tx.amount),
      tx.bookingId,
      `"${tx.skillTitle.replace(/"/g, '""')}"`,
      `"${tx.note.replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skillverse-ledger-${activeMember.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('success', 'Wallet ledger exported as CSV.');
  };

  const badgeForType = (type: string) => {
    switch (type) {
      case 'BOOKING_DEBIT':
        return {
          label: 'Booking Debit',
          cls: 'bg-rose-500/10 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35 dark:border-rose-400/35',
          Icon: ArrowUpRight,
        };
      case 'CANCELLATION_REFUND':
        return {
          label: 'Refund',
          cls: 'bg-orange-500/10 dark:bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/35 dark:border-orange-400/35',
          Icon: RefreshCw,
        };
      default:
        return {
          label: 'Mentor Earning',
          cls: 'bg-cyan-500/10 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/35 dark:border-cyan-400/35',
          Icon: ArrowDownLeft,
        };
    }
  };

  return (
    <div className="space-y-6 pb-24 lg:pb-12">
      {/* Asymmetric Vault Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#060D21] via-[#0B1533] to-[#131936] text-white p-6 border border-cyan-400/30 shadow-[0_0_50px_rgba(34,211,238,0.14)] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono-code text-[11px] uppercase tracking-widest text-cyan-300">
                Digital Credit Vault
              </div>
              <div className="font-mono-code text-4xl font-extrabold mt-2 flex items-baseline gap-2">
                <AnimatedCounter value={activeBalance} />
                <span className="text-sm font-medium text-orange-300">
                  CREDITS
                </span>
              </div>
            </div>
            <DigitalCoin size="lg" />
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 space-y-1.5 text-xs font-mono-code">
            <div className="flex items-center justify-between text-slate-300">
              <span>Starting Demo Credits</span>
              <span className="font-semibold text-white">
                {activeMember.startingCredits} cr
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span>Net Ledger Activity</span>
              <span className="font-semibold text-white">
                {netDelta >= 0 ? `+${netDelta}` : netDelta} cr
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-cyan-300 pt-1">
              <ShieldCheck className="w-4 h-4" />
              <span>
                Verified: {activeMember.startingCredits} + ({netDelta}) ={' '}
                {activeBalance} credits
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-cyan-400/20 p-5 flex flex-col justify-between shadow-sm dark:shadow-none">
            <span className="font-mono-code text-[11px] uppercase text-slate-500 dark:text-slate-400">
              Mentor Earnings
            </span>
            <div className="font-mono-code text-3xl font-bold text-cyan-700 dark:text-cyan-300 mt-3">
              +{totalEarned} cr
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
              Paid on session completion
            </span>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-rose-400/20 p-5 flex flex-col justify-between shadow-sm dark:shadow-none">
            <span className="font-mono-code text-[11px] uppercase text-slate-500 dark:text-slate-400">
              Total Spent
            </span>
            <div className="font-mono-code text-3xl font-bold text-rose-600 dark:text-rose-300 mt-3">
              -{totalSpent} cr
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
              Deducted at booking time
            </span>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-orange-400/20 p-5 flex flex-col justify-between shadow-sm dark:shadow-none">
            <span className="font-mono-code text-[11px] uppercase text-slate-500 dark:text-slate-400">
              Refunds Received
            </span>
            <div className="font-mono-code text-3xl font-bold text-orange-600 dark:text-orange-300 mt-3">
              +{totalRefunded} cr
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
              100% ≥2h · 50% &lt;2h
            </span>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="rounded-2xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 shadow-md dark:shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Transaction Ledger ({ledger.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Immutable credit history for {activeMember.name}
            </p>
          </div>
          <button
            onClick={exportCsv}
            disabled={ledger.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-cyan-500/35 dark:border-cyan-400/30 text-xs font-mono-code font-semibold text-cyan-700 dark:text-cyan-300 disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>

        {ledger.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No transactions yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 text-[11px] font-mono-code uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/60">
                  <th className="py-3 px-5">Date & Time</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Session Reference</th>
                  <th className="py-3 px-4">Details</th>
                  <th className="py-3 px-5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10 text-xs">
                {ledger.map((tx, idx) => {
                  const badge = badgeForType(tx.type);
                  const Icon = badge.Icon;
                  return (
                    <motion.tr
                      key={tx.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="py-3.5 px-5 text-slate-600 dark:text-slate-300 whitespace-nowrap font-mono-code text-[11px]">
                        {formatDateTime(tx.timestamp)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold ${badge.cls}`}
                        >
                          <Icon className="w-3 h-3" />
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-mono-code font-semibold text-slate-900 dark:text-white">
                          {tx.bookingId}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {tx.skillTitle}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{tx.note}</td>
                      <td
                        className={`py-3.5 px-5 text-right font-mono-code font-bold whitespace-nowrap ${
                          tx.amount > 0
                            ? 'text-cyan-700 dark:text-cyan-300'
                            : tx.amount < 0
                            ? 'text-rose-600 dark:text-rose-300'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {tx.amount > 0 ? `+${tx.amount}` : tx.amount} cr
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
