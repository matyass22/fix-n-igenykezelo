// A FIX-N felirat a szórólap szerint: keskeny, vastag nagybetűk, a „N” márkakékben.
// Betűből építjük, mert vektoros logófájl nincs
const sizes = {
  sm: 'text-2xl',
  md: 'text-3xl',
  lg: 'text-5xl',
};

export function Wordmark({ size = 'md', className = '' }: { size?: keyof typeof sizes; className?: string }) {
  return (
    <span className={`font-heading font-extrabold uppercase leading-none tracking-tight text-ink ${sizes[size]} ${className}`}>
      FIX-<span className="text-brand">N</span>
    </span>
  );
}
