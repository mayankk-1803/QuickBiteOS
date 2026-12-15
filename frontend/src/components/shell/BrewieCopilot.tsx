'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import { useQuikBite } from '../../store/QuikBiteContext';
import { formatINR } from '../../utils/export';

interface ChatMsg {
  id: string;
  role: 'brewie' | 'user';
  text: string;
}

const QUICK_PROMPTS = [
  "Today's revenue & orders?",
  'What stock is running low?',
  'Active kitchen & UPI queue?',
  'Top selling menu items?',
];

export const BrewieCopilot: React.FC<{ variant: 'card' | 'floating' }> = ({ variant }) => {
  const { state } = useQuikBite();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'brewie',
      text: `Hey! I'm BREWIE, your cafe buddy at ${state.settings.cafeName}. Ask me about today's revenue, live KDS tickets, or low-stock ingredients.`,
    },
  ]);

  const answerQuery = (query: string): string => {
    const q = query.toLowerCase();
    const validOrders = state.orders.filter((o) => o.status !== 'cancelled');
    const totalRev = validOrders.reduce((s, o) => s + o.total, 0);
    const lowStock = state.ingredients.filter((i) => i.stockQty <= i.lowStockThreshold);
    const inKitchen = state.orders.filter((o) => o.status === 'in_kitchen' || o.status === 'pending');
    const upiQueue = state.orders.filter((o) => o.status === 'upi_queue');
    const ready = state.orders.filter((o) => o.status === 'ready');

    if (q.includes('revenue') || q.includes('sale') || q.includes('today')) {
      const avg = validOrders.length ? totalRev / validOrders.length : 0;
      return `Today you have ${validOrders.length} orders totaling ${formatINR(totalRev)} (avg ticket ${formatINR(avg)}). ${
        upiQueue.length ? `${upiQueue.length} order(s) are awaiting UPI verification.` : 'All UPI payments are clear.'
      }`;
    }

    if (q.includes('low') || q.includes('stock') || q.includes('inventory')) {
      if (lowStock.length === 0) {
        return 'All ingredients are at optimal stock levels right now!';
      }
      return `${lowStock.length} ingredient(s) need attention: ${lowStock
        .map((i) => `${i.name} (${i.stockQty} ${i.unit} left, alert at ${i.lowStockThreshold})`)
        .join('; ')}.`;
    }

    if (q.includes('kitchen') || q.includes('kds') || q.includes('queue') || q.includes('ticket')) {
      return `Live Kitchen Snapshot: ${upiQueue.length} in UPI Queue, ${inKitchen.length} Pending/In Kitchen, and ${ready.length} Ready to Serve.`;
    }

    if (q.includes('top') || q.includes('selling') || q.includes('popular') || q.includes('menu')) {
      const counts: Record<string, number> = {};
      validOrders.forEach((o) =>
        o.items.forEach((it) => {
          counts[it.name] = (counts[it.name] || 0) + it.quantity;
        })
      );
      const sorted = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3);
      if (sorted.length === 0) return 'No items sold yet today.';
      return `Top sellers today: ${sorted.map(([name, qty]) => `${name} (${qty}x)`).join(', ')}.`;
    }

    return `Here's a quick pulse for ${state.settings.cafeName}: ${validOrders.length} orders (${formatINR(
      totalRev
    )}), ${inKitchen.length} active in kitchen, and ${lowStock.length} low-stock alert(s). Try asking about revenue, low stock, or top sellers!`;
  };

  const handleSend = (text?: string) => {
    const query = (text ?? input).trim();
    if (!query) return;
    const reply = answerQuery(query);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: query },
      { id: `b-${Date.now() + 1}`, role: 'brewie', text: reply },
    ]);
    if (!text) setInput('');
  };

  const chatBody = (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 max-h-60 min-h-[150px]">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`text-xs leading-relaxed p-3 rounded-xl ${
              m.role === 'brewie'
                ? 'bg-[#F7F4EF] dark:bg-stone-800/80 text-[#1C1613] dark:text-[#F5F2EB]'
                : 'bg-[#1C1613] dark:bg-[#C86D3B] text-white ml-6'
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5 my-3">
        {QUICK_PROMPTS.map((p) => (
          <button
            key={p}
            onClick={() => handleSend(p)}
            className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#F7F4EF] dark:bg-stone-800 hover:bg-[#C86D3B]/15 text-[#1C1613] dark:text-stone-200 border border-[#E7E2D8] dark:border-stone-700 transition-colors"
          >
            {p}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask BREWIE anything..."
          className="flex-1 px-3.5 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-700 text-xs focus:outline-none focus:border-[#C86D3B]"
        />
        <button
          type="submit"
          className="p-2 rounded-xl bg-[#C86D3B] text-white hover:bg-[#b55f31] transition-colors shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );

  if (variant === 'card') {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-5 flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#C86D3B]/15 text-[#C86D3B] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold">BREWIE</h3>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">Your cafe buddy</p>
            </div>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] dark:bg-emerald-900/40 dark:text-emerald-300">
            Live State
          </span>
        </div>
        {chatBody}
      </div>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 no-print">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="mb-3 w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 shadow-2xl p-4"
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E7E2D8] dark:border-stone-800">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-[#C86D3B]" />
                <span className="font-bold text-sm">BREWIE • Cafe Copilot</span>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-1 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {chatBody}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen((o) => !o)}
        className="px-4 py-3 rounded-full bg-[#1C1613] dark:bg-[#C86D3B] text-white shadow-xl hover:opacity-95 transition-all inline-flex items-center gap-2 text-xs font-bold"
      >
        <Sparkles className="w-4 h-4 text-[#C86D3B] dark:text-white" />
        Ask BREWIE
      </button>
    </div>
  );
};
