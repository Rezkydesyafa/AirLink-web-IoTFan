import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';

export function Button({
  className,
  variant = 'default',
  size = 'default',
  loading,
  children,
  ...props
}) {
  const variants = {
    default:
      'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 shadow-blue-200 shadow-lg hover:shadow-xl',
    outline:
      'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm',
    ghost: 'text-slate-600 hover:bg-slate-100',
    danger: 'bg-red-500 text-white hover:bg-red-600 shadow-red-200 shadow-lg',
    gray: 'bg-slate-100 text-slate-900 hover:bg-slate-200',
  };

  const sizes = {
    default: 'h-11 px-4 py-2 text-sm',
    sm: 'h-9 px-3 text-xs',
    lg: 'h-14 px-8 text-lg font-semibold',
    icon: 'h-11 w-11 p-0 flex items-center justify-center',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-xl font-medium transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]',
        variants[variant],
        sizes[size],
        className
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
      {children}
    </button>
  );
}
