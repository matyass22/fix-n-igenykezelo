// Gombstílusok egy helyen. Függvényként adjuk, hogy <button>, <Link> és <a> is ugyanazt kapja.
// A megjelenítést (display) és a méretet külön paraméter adja: a className-ben ne írjuk felül őket,
// mert az ütköző Tailwind osztályok (pl. inline-flex és hidden, px-5 és px-0) közül nem a később írt nyer

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-soft';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm';

const base =
  'items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold transition-colors active:translate-y-px disabled:pointer-events-none disabled:bg-slate-200 disabled:text-slate-600 disabled:border-transparent';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-hover',
  secondary: 'border border-slate-300 bg-white text-ink hover:border-slate-400 hover:bg-slate-50',
  ghost: 'text-ink hover:bg-slate-100',
  danger: 'bg-red-700 text-white hover:bg-red-800',
  'danger-soft': 'bg-red-50 text-red-700 hover:bg-red-100',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-5 text-base',
  lg: 'h-13 px-6 text-lg',
  // Csak ikonos, négyzetes gombok (a szöveget sr-only vagy aria-label adja)
  icon: 'size-11 p-0',
  'icon-sm': 'size-9 p-0',
};

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  // Reszponzív elrejtéshez pl. 'hidden sm:inline-flex' vagy 'inline-flex sm:hidden'
  display = 'inline-flex',
  className = '',
}: { variant?: ButtonVariant; size?: ButtonSize; display?: string; className?: string } = {}) {
  return `${display} ${base} ${variants[variant]} ${sizes[size]} ${className}`.trim();
}
