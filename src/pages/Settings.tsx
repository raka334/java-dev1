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
      <header className="mb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-1 font-medium">Manage your multi-currency preferences and exchange rates.</p>
      </header>

      <Card className="flex flex-col gap-4">
        <h2 className="text-base font-bold text-slate-900 tracking-tight">Currency Settings</h2>
        <div className="max-w-md">
          <Select
            label="Primary Currency"
            value={primaryCurrency}
            onChange={(e) => setPrimaryCurrency(e.target.value as Currency)}
            options={CURRENCIES.map(c => ({ value: c, label: c }))}
          />
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <h2 className="text-base font-bold text-slate-900 tracking-tight">Exchange Rates</h2>
          <Button 
            variant={useCustomRates ? "primary" : "secondary"}
            onClick={() => setUseCustomRates(!useCustomRates)}
          >
            {useCustomRates ? 'Using Custom Rates' : 'Using Live Rates'}
          </Button>
        </div>
        
        <p className="text-sm font-medium text-slate-500">
          {useCustomRates 
            ? "Set your own custom exchange rates relative to your primary currency."
            : `Live exchange rates. Values are relative to 1 ${primaryCurrency}.`}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
          {CURRENCIES.filter(c => c !== primaryCurrency).map(currency => (
            <div key={currency} className="flex flex-col gap-2 p-4 bg-slate-50 rounded-lg border border-slate-200 shadow-sm relative overflow-hidden">
              <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-slate-100 to-transparent pointer-events-none"></div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-900 text-sm">1 {primaryCurrency}</span>
                <span className="text-slate-400 text-xs">=</span>
              </div>
              {useCustomRates ? (
                <Input
                  label={currency}
                  type="number"
                  value={customRates[currency] || ''}
                  onChange={(e) => setCustomRate(currency, parseFloat(e.target.value) || 0)}
                />
              ) : (
                <span className="text-lg font-bold tracking-tight text-emerald-600">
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
