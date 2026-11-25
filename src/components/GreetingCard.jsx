import { CARD_BY_ID } from '../data/catalog'

export default function GreetingCard({ card, className = '' }) {
  const d = CARD_BY_ID[card?.designId] || CARD_BY_ID.ivory
  return (
    <div className={`relative overflow-hidden rounded-2xl p-5 shadow-[0_6px_24px_rgba(91,69,75,0.12)] ${className}`} style={{ background: d.bg, color: d.ink }}>
      <svg className="absolute -right-6 -top-6 h-24 w-24 opacity-60" viewBox="0 0 100 100" aria-hidden="true">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="50" cy="28" rx="11" ry="22" fill={d.accent} transform={`rotate(${a} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="8" fill={d.ink} opacity="0.4" />
      </svg>
      <p className="text-xs uppercase tracking-[0.2em] opacity-70">Untuk</p>
      <p className="font-display text-xl">{card?.to || 'Nama penerima'}</p>
      <p className="mt-3 min-h-12 whitespace-pre-line font-display text-[15px] italic leading-relaxed">
        {card?.message || 'Tulis pesan yang ingin kamu sampaikan…'}
      </p>
      <p className="mt-3 text-right text-sm">— {card?.from || 'Dari kamu'}</p>
    </div>
  )
}
