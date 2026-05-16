import React from 'react';

export const Card = ({ children, className = '', hover = false }: { children: React.ReactNode, className?: string, hover?: boolean }) => (
  <div className={`bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-primary)] p-6 ${hover ? 'transition-transform duration-[var(--duration-normal)] ease-[var(--ease-out)] hover:-translate-y-[2px]' : ''} ${className}`} style={{ boxShadow: hover ? undefined : 'var(--card-shadow)' }}>
    {children}
  </div>
);

export const Button = ({ children, onClick, type = 'button', variant = 'primary', className = '', disabled = false }: {
  children: React.ReactNode,
  onClick?: () => void,
  type?: 'button' | 'submit',
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost',
  className?: string,
  disabled?: boolean
}) => {
  const baseStyles = "px-4 py-2 rounded-lg text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 transition-all duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    primary: "bg-[#0052FF] hover:bg-[#0040CC] text-white focus-visible:ring-[#0052FF] shadow-sm",
    secondary: "bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] border border-[var(--border-primary)] focus-visible:ring-[var(--border-secondary)]",
    danger: "bg-[var(--accent-red)] hover:bg-[#C94E56] text-white focus-visible:ring-[var(--accent-red)]",
    ghost: "bg-transparent hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] focus-visible:ring-[var(--border-secondary)]"
  };

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${baseStyles} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

export const Input = ({ label, type = 'text', value, onChange, required, className = '', placeholder, error }: {
  label: string,
  type?: string,
  value: string | number,
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void,
  required?: boolean,
  className?: string,
  placeholder?: string,
  error?: string
}) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="text-sm font-medium text-[var(--text-primary)]">{label}</label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      required={required}
      placeholder={placeholder}
      className={`px-3 py-2 bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent transition-colors ${error ? 'border-[var(--accent-red)] focus:ring-[var(--accent-red)]' : 'border-[var(--border-primary)] focus:ring-[#0052FF]/30'} placeholder:text-[var(--text-tertiary)]`}
    />
    {error && <span className="text-xs text-[var(--accent-red)] font-medium">{error}</span>}
  </div>
);

export const Select = ({ label, value, onChange, options, required, className = '' }: {
  label: string,
  value: string,
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void,
  options: {value: string, label: string}[],
  required?: boolean,
  className?: string
}) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="text-sm font-medium text-[var(--text-primary)]">{label}</label>
    <select
      value={value}
      onChange={onChange}
      required={required}
      className="px-3 py-2 bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm border border-[var(--border-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0052FF]/30 focus:border-transparent transition-colors appearance-none"
    >
      <option value="" disabled>Select {label.toLowerCase()}</option>
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);
