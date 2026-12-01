// Ikon kartun untuk menu dan kategori. Produk tetap memakai foto.
const O = { stroke: '#2E1720', strokeWidth: 1.8, strokeLinejoin: 'round', strokeLinecap: 'round' }
const Fl = ({ x, y, r = 6, c = '#FF6F9F', m = '#FFC247' }) => <g {...O}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={x + r * 0.75 * Math.sin((a * Math.PI) / 180)} cy={y - r * 0.75 * Math.cos((a * Math.PI) / 180)} r={r * 0.62} fill={c} />)}<circle cx={x} cy={y} r={r * 0.5} fill={m} /></g>
const Leaf = ({ d }) => <path d={d} fill="#3FA06B" {...O} />
const Face = ({ x, y }) => <g {...O} fill="none"><circle cx={x - 5} cy={y} r=".9" fill="#2E1720" /><circle cx={x + 5} cy={y} r=".9" fill="#2E1720" /><path d={`M${x - 2.5} ${y + 2}q2.5 2.5 5 0`} /></g>
const P = ({ d, f = 'none' }) => <path d={d} fill={f} {...O} />
const Bow = ({ x, y, f = '#BE1E56' }) => <P f={f} d={`M${x} ${y}c-4-8-13-7-11 0 1 5 8 4 11 0c3 4 10 5 11 0 2-7-7-8-11 0Z`} />

const I = {
  flowers: <><Leaf d="M18 30q-8-8-2-14q8 4 8 12Z" /><Leaf d="M46 30q8-8 2-14q-8 4-8 12Z" /><Fl x={23} y={24} /><Fl x={41} y={24} c="#FFF" /><Fl x={32} y={17} r={7} c="#FF8A5C" /><P f="#FFF1DE" d="M14 31L32 37L50 31L38 57H26Z" /><Face x={32} y={43} /></>,
  diy: <><P f="#FFF" d="M30 34L44 10q4 8-2 14L34 36ZM34 34L20 10q-4 8 2 14L30 36Z" /><P f="#FF6F9F" d="M28 36a7.5 7.5 0 1 0 1 10l3-10ZM36 36a7.5 7.5 0 1 1-1 10l-3-10Z" /><circle cx="22" cy="43" r="3.2" fill="#FFE8C2" {...O} /><circle cx="42" cy="43" r="3.2" fill="#FFE8C2" {...O} /><Fl x={50} y={20} r={5} /></>,
  vase: <><P d="M32 34V16M28 34L22 20M36 34L42 20" /><Fl x={32} y={14} r={6.5} c="#FFC247" m="#FF8A5C" /><Fl x={21} y={20} r={5} /><Fl x={43} y={20} r={5} c="#FFF" /><P f="#6EC5E9" d="M25 30H39V35C52 40 49 56 40 56H24C15 56 12 40 25 35Z" /><Face x={32} y={45} /></>,
  decor: <><P f="#FFC247" d="M32 9q7 8 0 13q-7-5 0-13Z" /><P d="M32 22V28" /><P f="#C9A6FF" d="M17 28H47V52Q47 56 43 56H21Q17 56 17 52Z" /><ellipse cx="32" cy="28" rx="15" ry="4" fill="#FFF" {...O} /><Face x={32} y={42} /></>,
  gift: <><P f="#FF8A5C" d="M14 30H50V56H14Z" /><P f="#FFB08F" d="M11 22H53V31H11Z" /><P f="#FFF" d="M28 22H36V56H28Z" /><Bow x={32} y={21} /></>,
  byo: <><P f="#FFF1DE" d="M8 34q0-22 24-22t24 18q0 8-9 8h-6q-5 0-3 6t-6 8Q8 50 8 34Z" /><circle cx="19" cy="30" r="4" fill="#FF6F9F" {...O} /><circle cx="29" cy="22" r="4" fill="#FFC247" {...O} /><circle cx="42" cy="25" r="4" fill="#3FA06B" {...O} /><circle cx="20" cy="42" r="4" fill="#6EC5E9" {...O} /><Fl x={47} y={46} r={7} /></>,
  budget: <><P f="#8B5E3C" d="M10 20H48Q53 20 53 25V51Q53 56 48 56H14Q10 56 10 51Z" /><P f="#3FA06B" d="M16 20V11H44V20" /><P f="#FFC247" d="M40 32H56V44H40a6 6 0 0 1 0-12Z" /><circle cx="43" cy="38" r="2" fill="#2E1720" /></>,
  moments: <><P f="#FFF" d="M11 16H53V56H11Z" /><P f="#BE1E56" d="M11 16H53V27H11Z" /><P d="M21 10V20M43 10V20" /><P f="#FF6F9F" d="M32 51C14 40 24 29 32 37C40 29 50 40 32 51Z" /></>,
  birthday: <><P f="#FFF" d="M12 38H52V56H12Z" /><P f="#FF6F9F" d="M12 38q5 8 10 0q5 8 10 0q5 8 10 0q5 8 10 0V32H12Z" /><P d="M32 32V22" /><P f="#FFC247" d="M32 11q5 6 0 10q-5-4 0-10Z" /></>,
  graduation: <><P f="#4A2A35" d="M6 26L32 14L58 26L32 38Z" /><P f="#BE1E56" d="M18 32V44Q32 54 46 44V32L32 38Z" /><P d="M54 28V44" /><circle cx="54" cy="46" r="3" fill="#FFC247" {...O} /></>,
  anniversary: <><P f="#FF6F9F" d="M26 44C2 30 14 14 26 24C38 14 50 30 26 44Z" /><P f="#BE1E56" d="M42 56C24 46 33 34 42 42C51 34 60 46 42 56Z" /></>,
  'just-because': <><circle cx="32" cy="33" r="21" fill="#FFC247" {...O} /><Face x={32} y={30} /><P d="M20 38q12 14 24 0" /><Fl x={48} y={17} r={7} /></>,
  kit: <><Fl x={24} y={20} /><Fl x={40} y={19} c="#FFC247" m="#FF8A5C" /><P f="#E9B07A" d="M13 28L32 33L51 28V52L32 57L13 52Z" /><P d="M32 33V57" /><P f="#FFD9AE" d="M13 28L7 36L26 42L32 33ZM51 28L57 36L38 42L32 33Z" /></>,
  material: <><P f="#FF6F9F" d="M14 14H25V54H14Z" /><P f="#FFF" d="M26 18H37V54H26Z" /><P f="#6EC5E9" d="M38 12H49V54H38Z" /><Bow x={32} y={40} /></>,
  craft: <><P d="M32 56V30M20 52L28 34M44 52L36 34" /><Fl x={32} y={17} r={8} /><Fl x={18} y={30} c="#C9A6FF" /><Fl x={46} y={30} c="#FFC247" m="#FF8A5C" /></>,
  ceramic: <><P f="#FF8A5C" d="M24 10H40L37 20C54 28 48 56 40 56H24C16 56 10 28 27 20Z" /><P d="M16 36q16 8 32 0" /></>,
  glass: <><P d="M32 46V18" /><Fl x={32} y={15} r={7} /><P f="#BDE8F7" d="M22 26H42L39 56H25Z" /><P d="M24 40H40" /></>,
  basket: <><P d="M15 34C15 4 49 4 49 34" /><Fl x={25} y={28} /><Fl x={39} y={28} c="#FFF" /><P f="#D49A5E" d="M9 33H55L49 56H15Z" /><P d="M13 44H51M24 33L26 56M40 33L38 56" /></>,
  pot: <><Leaf d="M32 34Q12 30 14 12Q30 14 32 34Z" /><Leaf d="M32 34Q52 30 50 12Q34 14 32 34Z" /><P f="#6EC5E9" d="M16 33H48L44 56H20Z" /><Face x={32} y={43} /></>,
  scent: <><P d="M32 34L24 8M32 34V7M32 34L41 9" /><P f="#FFC247" d="M27 28H37V35H27Z" /><P f="#C9A6FF" d="M18 35H46V56H18Z" /><Face x={32} y={45} /></>,
  preserved: <><P d="M32 48V28" /><Fl x={32} y={25} r={9} c="#BE1E56" /><path d="M15 50V29C15 3 49 3 49 29V50Z" fill="#E3F5FB" fillOpacity=".45" {...O} /><P f="#8B5E3C" d="M10 49H54V56H10Z" /></>,
  wall: <><P f="#D49A5E" d="M14 9H50V56H14Z" /><P f="#FFF" d="M20 15H44V50H20Z" /><P d="M32 46V30" /><Fl x={32} y={27} r={7} /></>,
  table: <><P f="#FFF" d="M14 22H42V48Q42 56 34 56H22Q14 56 14 48Z" /><P d="M42 28q13-2 11 8t-11 8M22 16q-3-4 0-8M32 16q-3-4 0-8" /><Face x={28} y={38} /></>,
  hampers: <><P f="#C9A6FF" d="M19 14H32V36H19Z" /><Fl x={42} y={24} r={8} /><P f="#D49A5E" d="M8 32H56L50 56H14Z" /><P d="M12 44H52" /><Bow x={32} y={42} /></>,
  box: <><P f="#C9A6FF" d="M14 28H50V56H14Z" /><P f="#E3D4FA" d="M10 20H54V29H10Z" /><Bow x={32} y={19} /></>,
  bag: <><P d="M23 26V18Q23 9 32 9T41 18V26" /><P f="#FF6F9F" d="M13 24H51L54 56H10Z" /><Fl x={32} y={40} r={8} c="#FFF" /></>,
  card: <><P f="#FFF" d="M16 10H48V42H16Z" /><P f="#FF6F9F" d="M32 34C18 25 26 16 32 22C38 16 46 25 32 34Z" /><P f="#FFC247" d="M8 30L32 44L56 30V56H8Z" /></>,
}
I.tools = I.diy

// Grid lingkaran: ikon di atas, nama di bawah.
export default function MenuIcon({ id, label, bg, active, className = '' }) {
  return (
    <span className={`flex flex-col items-center gap-2 text-center ${className}`}>
      <span className={`grid h-[62px] w-[62px] place-items-center rounded-full transition group-hover:-translate-y-1 group-active:scale-[.97] ${active ? 'ring-[3px] ring-berry ring-offset-2 ring-offset-ivory' : ''}`} style={{ background: bg }}>
        <svg viewBox="0 0 64 64" className="h-[46px] w-[46px]" aria-hidden="true">{I[id]}</svg>
      </span>
      <span className={`text-xs leading-tight ${active ? 'font-bold text-berry' : 'font-medium'}`}>{label}</span>
    </span>
  )
}
