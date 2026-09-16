// A FIX-N felirat a szórólap szerint: keskeny, vastag nagybetűk, a „N” márkakékben.
// Betűből építjük, mert vektoros logófájl nincs
const sizes = {
  sm: 'text-[1.75rem]',
  md: 'text-4xl',
  lg: 'text-5xl',
};

const tones = {
  // Világos alapon
  default: { base: 'text-ink', accent: 'text-brand' },
  // Sötétkék alapon (lábléc)
  inverted: { base: 'text-white', accent: 'text-brand-light' },
};

export function Wordmark({
  size = 'md',
  tone = 'default',
  className = '',
}: {
  size?: keyof typeof sizes;
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <span className={`font-heading font-extrabold uppercase leading-none tracking-tight ${tones[tone].base} ${sizes[size]} ${className}`}>
      FIX-<span className={tones[tone].accent}>N</span>
    </span>
  );
}
