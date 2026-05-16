import { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Loader2, Sparkles, User as UserIcon } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useAppContext } from '../store';

type Message = {
  role: 'user' | 'model';
  content: string;
};

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: "Hi! I'm FinSight AI. I can analyze your finances and give you personalized advice. How can I help you today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user, expenses, incomes, budgets, primaryCurrency, convertAmount } = useAppContext();

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const totalIncome = incomes.reduce((s, i) => s + convertAmount(i.amount, i.currency), 0);
      const totalExpenses = expenses.reduce((s, e) => s + convertAmount(e.amount, e.currency), 0);

      const balance = totalIncome - totalExpenses;
      const savingsRate = totalIncome > 0 ? (balance / totalIncome) * 100 : 0;
      const healthScore = Math.min(100, Math.max(0, Math.round((savingsRate * 1.5) + 20)));

      const currentYearMonth = new Date().toISOString().slice(0, 7);
      const monthlyBudgets = budgets.filter(b => b.month === currentYearMonth);
      const monthlyExpenses = expenses.filter(e => e.date.startsWith(currentYearMonth));

      const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Education', 'Other'];
      const budgetProgress = CATEGORIES.map(cat => {
        const budget = monthlyBudgets.find(b => b.category === cat);
        const spent = monthlyExpenses.filter(e => e.category === cat).reduce((sum, e) => sum + convertAmount(e.amount, e.currency), 0);
        const limit = budget ? budget.amount : 0;
        return { category: cat, limit, spent, isOver: limit > 0 && spent > limit };
      }).filter(s => s.limit > 0 || s.spent > 0);

      const payload = {
        prompt: userMessage,
        history: messages.filter(m => m.role === 'user' || m.role === 'model').map(m => m.content),
        userData: {
          primaryCurrency,
          healthScore,
          totalIncome,
          totalExpenses,
          remainingBalance: balance,
          budgetProgress,
          transactions: [...expenses, ...incomes].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10).map(tx => ({ type: 'category' in tx ? 'Expense' : 'Income', amount: tx.amount, currency: tx.currency || primaryCurrency, date: tx.date, description: 'title' in tx ? tx.title : tx.source }))
        }
      };

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch response');
      }

      setMessages(prev => [...prev, { role: 'model', content: data.text }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', content: "Sorry, I am having trouble connecting to my servers right now. Please check your Gemini API Key in the AI Studio settings." }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 w-14 h-14 bg-[#0052FF] text-white rounded-full
        shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-[var(--duration-normal)] ease-[var(--ease-out)] flex items-center justify-center z-40
        ${isOpen ? 'scale-90 opacity-0 pointer-events-none' : 'scale-100 opacity-100'}`}
        aria-label="Open AI chat assistant"
      >
        <MessageSquare size={24} className="fill-current" />
      </button>

      <div className={`fixed bottom-6 right-6 w-full max-w-sm sm:max-w-md bg-[var(--bg-elevated)] rounded-2xl shadow-2xl border border-[var(--border-primary)] flex flex-col z-50 transform transition-all duration-[var(--duration-normal)] ease-[var(--ease-out)] origin-bottom-right
        ${isOpen ? 'scale-100 opacity-100 h-[600px] max-h-[85vh]' : 'scale-90 opacity-0 pointer-events-none h-[0px]'}`}>

        <div className="flex items-center justify-between p-4 bg-[#0052FF] text-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <Sparkles size={18} className="text-white" />
            </div>
            <div>
              <h3 className="font-bold tracking-tight">FinSight AI</h3>
              <p className="text-xs text-white/70 font-medium tracking-wide">YOUR FINANCIAL ADVISOR</p>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/20 rounded-xl transition-colors duration-[var(--duration-fast)]" aria-label="Close chat">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-[var(--bg-secondary)]">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeSlideUp`}>
              <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${msg.role === 'user' ? 'bg-[var(--accent-blue-light)] text-[#0052FF]' : 'bg-[#0052FF] text-white shadow-sm'}`}>
                  {msg.role === 'user' ? <UserIcon size={16} /> : <Sparkles size={16} />}
                </div>
                <div className={`p-4 rounded-2xl text-[15px] leading-relaxed shadow-sm ${
                  msg.role === 'user'
                  ? 'bg-[#0052FF] text-white rounded-tr-sm'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border items-start border-[var(--border-primary)] rounded-tl-sm'
                }`}>
                  {msg.role === 'user' ? (
                    msg.content
                  ) : (
                    <div className="markdown-body prose max-w-none text-[14px]">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start animate-fadeSlideUp">
              <div className="flex gap-3 max-w-[80%] flex-row">
                <div className="w-8 h-8 rounded-full flex-shrink-0 bg-[#0052FF] text-white shadow-sm flex items-center justify-center">
                  <Sparkles size={16} />
                </div>
                <div className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-tl-sm shadow-sm flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin text-[#0052FF]" />
                  <span className="text-sm text-[var(--text-secondary)] font-medium">Analyzing...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-[var(--bg-elevated)] border-t border-[var(--border-primary)] rounded-b-2xl">
          <form onSubmit={handleSend} className="flex gap-2 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your spending..."
              className="flex-1 px-4 py-3 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#0052FF]/30 focus:bg-[var(--bg-elevated)] transition-colors pr-12 placeholder:text-[var(--text-tertiary)]"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="absolute right-2 top-2 p-2 bg-[#0052FF] text-white rounded-lg hover:bg-[#0040CC] disabled:opacity-50 disabled:hover:bg-[#0052FF] transition-colors duration-[var(--duration-fast)] active:scale-95"
              aria-label="Send message"
            >
              <Send size={18} className="ml-0.5" />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
