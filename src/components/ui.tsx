import React from 'react';

export const Card = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200/75 p-6 ${className}`}>
    {children}
  </div>
);

export const Button = ({ children, onClick, type = 'button', variant = 'primary', className = '' }: {
  children: React.ReactNode, 
  onClick?: () => void, 
  type?: 'button' | 'submit',
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost',
  className?: string
}) => {
  const baseStyles = "px-4 py-2 rounded-lg text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-offset-2";
  const variants = {
    primary: "bg-slate-900 hover:bg-slate-800 text-white focus:ring-slate-900 shadow-sm",
    secondary: "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 focus:ring-slate-200 shadow-sm",
    danger: "bg-rose-600 hover:bg-rose-700 text-white focus:ring-rose-600 shadow-sm",
    ghost: "bg-transparent hover:bg-slate-100 text-slate-600 focus:ring-slate-200"
  };
  
  return (
    <button type={type} onClick={onClick} className={`${baseStyles} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

export const Input = ({ label, type = 'text', value, onChange, required, className = '' }: {
  label: string, 
  type?: string, 
  value: string | number, 
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void,
  required?: boolean,
  className?: string
}) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="text-sm font-medium text-slate-700">{label}</label>
    <input 
      type={type} 
      value={value} 
      onChange={onChange} 
      required={required}
      className="px-3 py-2 bg-white text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-slate-400 transition-colors shadow-sm placeholder:text-slate-400"
    />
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
    <label className="text-sm font-medium text-slate-700">{label}</label>
    <select 
      value={value} 
      onChange={onChange}
      required={required}
      className="px-3 py-2 bg-white text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-slate-400 transition-colors shadow-sm appearance-none"
    >
      <option value="" disabled>Select {label.toLowerCase()}</option>
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);
