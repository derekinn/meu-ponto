// Símbolo do app: um cartão de ponto com um carimbo. O mesmo desenho do favicon.
export default function Marca({ className = 'w-7 h-7' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="5" y="2" width="22" height="28" rx="3" fill="var(--papel)" stroke="var(--verde)" strokeWidth="2" />
      <path d="M10 9h12M10 14h12M10 19h6" stroke="var(--verde)" strokeWidth="2" strokeLinecap="round" />
      <rect x="14.5" y="18" width="10" height="7" rx="1" fill="none" stroke="var(--vermelho)" strokeWidth="2" transform="rotate(-8 19.5 21.5)" />
    </svg>
  );
}
