import { useAppContext } from '../store';
import { Card, Button, Select, Input } from '../components/ui';
import { CURRENCIES, Currency } from '../types';

export default function Settings() {
  const {
    primaryCurrency, setPrimaryCurrency,
    exchangeRates, useCustomRates, setUseCustomRates,
    customRates, setCustomRate
  } = useAppContext();

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]" style={{ textWrap: 'balance' }}>Settings</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1 font-medium">Manage your multi-currency preferences and exchange rates.</p>
      </header>

      <Card className="flex flex-col gap-4 animate-fadeSlideUp">
        <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">Currency Settings</h2>
        <div className="max-w-md">
          <Select
            label="Primary Currency"
            value={primaryCurrency}
            onChange={(e) => setPrimaryCurrency(e.target.value as Currency)}
            options={CURRENCIES.map(c => ({ value: c, label: c }))}
          />
        </div>
      </Card>

      <Card className="flex flex-col gap-4 animate-fadeSlideUp" style={{ animationDelay: '80ms' }}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-primary)] pb-4">
          <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">Exchange Rates</h2>
          <Button
            variant={useCustomRates ? "primary" : "secondary"}
            onClick={() => setUseCustomRates(!useCustomRates)}
            className="transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]"
          >
            {useCustomRates ? 'Using Custom Rates' : 'Using Live Rates'}
          </Button>
        </div>

        <p className="text-sm font-medium text-[var(--text-secondary)]">
          {useCustomRates
            ? "Set your own custom exchange rates relative to your primary currency."
            : `Live exchange rates. Values are relative to 1 ${primaryCurrency}.`}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
          {CURRENCIES.filter(c => c !== primaryCurrency).map((currency, i) => (
            <div key={currency} className="flex flex-col gap-2 p-4 bg-[var(--bg-secondary)] rounded-lg border border-[var(--border-primary)] relative overflow-hidden animate-fadeSlideUp" style={{ animationDelay: `${160 + i * 60}ms` }}>
              <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[var(--bg-secondary)] to-transparent pointer-events-none"></div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[var(--text-primary)] text-sm">1 {primaryCurrency}</span>
                <span className="text-[var(--text-tertiary)] text-xs">=</span>
              </div>
              {useCustomRates ? (
                <Input
                  label={currency}
                  type="number"
                  value={customRates[currency] || ''}
                  onChange={(e) => setCustomRate(currency, parseFloat(e.target.value) || 0)}
                />
              ) : (
                <span className="text-lg font-bold tracking-tight text-[var(--accent-green)] font-mono tabular-nums">
                  {exchangeRates[currency] ? exchangeRates[currency].toFixed(4) : 'Loading...'} <span className="text-sm font-semibold">{currency}</span>
                </span>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
