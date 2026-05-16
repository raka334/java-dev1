import { useState } from 'react';
import { useAppContext } from '../store';
import { useNavigate } from 'react-router-dom';
import { Card, Button } from '../components/ui';
import { v4 as uuidv4 } from 'uuid';
import { Lock, Mail } from 'lucide-react';

const DEMO_EMAIL = 'demo@example.com';
const DEMO_PASSWORD = '12345678';

export default function Auth() {
  const { login } = useAppContext();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
        const user = {
          id: uuidv4(),
          name: 'Demo User',
          email: DEMO_EMAIL
        };
        login(user);
        navigate('/');
      } else {
        setError('Invalid email or password. Use demo@example.com / 12345678');
        setIsLoading(false);
      }
    }, 600);
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center p-4 bg-[var(--bg-secondary)] relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#0052FF]/10 rounded-full blur-3xl animate-pulseGlow" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-[var(--accent-green)]/10 rounded-full blur-3xl animate-pulseGlow" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[var(--border-primary)]/20 rounded-full blur-3xl" />
      </div>

      <div className="max-w-md w-full relative z-10">
        <div className="text-center mb-10 animate-fadeSlideUp">
          <div className="w-16 h-16 rounded-xl bg-[#0052FF] flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4 tracking-tighter shadow-md">
            FS
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]" style={{ textWrap: 'balance' }}>
            Welcome to FinSight
          </h1>
          <p className="text-[var(--text-secondary)] mt-2 text-sm font-medium">
            Sign in to your account
          </p>
        </div>

        <Card className="animate-fadeSlideUp" style={{ animationDelay: '100ms' }}>
          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-[var(--text-primary)]">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="demo@example.com"
                  className="w-full pl-9 pr-4 py-2 bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm border border-[var(--border-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0052FF]/30 focus:border-transparent transition-colors placeholder:text-[var(--text-tertiary)]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-[var(--text-primary)]">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="12345678"
                  className="w-full pl-9 pr-4 py-2 bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm border border-[var(--border-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0052FF]/30 focus:border-transparent transition-colors placeholder:text-[var(--text-tertiary)]"
                />
              </div>
            </div>

            {error && (
              <div className="bg-[var(--accent-red-light)] border border-[var(--accent-red)]/20 text-[var(--accent-red)] text-sm font-medium px-4 py-3 rounded-lg animate-fadeSlideUp">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="mt-2 w-full py-2.5 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97] disabled:opacity-70"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>

            <p className="text-center text-xs text-[var(--text-tertiary)]">
              Demo: demo@example.com / 12345678
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
}
