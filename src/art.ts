// Three original murals (viewBox 0 0 300 300), drawn once into <defs> and shown a piece per stone.
export const MURALS = [
  { id: 'm-sun', name: 'Sun Temple' },
  { id: 'm-owl', name: 'Moon Owl' },
  { id: 'm-koi', name: 'Koi Pond' },
];
export const MURAL_DEFS = `
<linearGradient id="sun-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a5a"/><stop offset=".55" stop-color="#ffd27a"/><stop offset="1" stop-color="#ffe9b0"/></linearGradient>
<linearGradient id="owl-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1f4a"/><stop offset="1" stop-color="#4a3f7a"/></linearGradient>
<radialGradient id="koi-water" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#4fc3c7"/><stop offset="1" stop-color="#1f6f7a"/></radialGradient>
<g id="m-sun">
  <rect width="300" height="300" fill="url(#sun-sky)"/>
  <circle cx="150" cy="120" r="56" fill="#fff4c8"/><circle cx="150" cy="120" r="44" fill="#ffd84a"/>
  <path d="M0 190 L60 120 L110 170 L160 110 L220 175 L260 135 L300 170 V300 H0Z" fill="#b8865a"/>
  <path d="M0 215 L70 165 L130 205 L200 160 L300 210 V300 H0Z" fill="#8a5f44"/>
  <g fill="#e6d2a8" stroke="#a8875a" stroke-width="2"><rect x="95" y="196" width="110" height="18"/><rect x="108" y="178" width="84" height="18"/><rect x="121" y="160" width="58" height="18"/><rect x="136" y="140" width="28" height="20"/></g>
  <path d="M136 140 L150 124 L164 140Z" fill="#c0503a"/>
  <rect x="146" y="196" width="8" height="18" fill="#5a3a2a"/>
  <path d="M0 240 H300 V300 H0Z" fill="#5f8a4a"/>
  <path d="M0 262 q75 -14 150 0 t150 0 V300 H0Z" fill="#4a7a3a"/>
  <g fill="#2f5a2a"><circle cx="34" cy="232" r="18"/><circle cx="52" cy="226" r="14"/><circle cx="262" cy="230" r="20"/><circle cx="244" cy="236" r="12"/></g>
  <g stroke="#7a4a2a" stroke-width="2" fill="none"><path d="M60 70 q8 -6 16 0 q8 -6 16 0"/><path d="M200 56 q6 -5 12 0 q6 -5 12 0"/></g>
</g>
<g id="m-owl">
  <rect width="300" height="300" fill="url(#owl-sky)"/>
  <circle cx="230" cy="64" r="34" fill="#fff6d0"/><circle cx="244" cy="56" r="30" fill="#2a2a5a"/>
  <g fill="#fff"><circle cx="40" cy="40" r="2"/><circle cx="90" cy="76" r="1.6"/><circle cx="150" cy="30" r="2"/><circle cx="60" cy="130" r="1.4"/><circle cx="270" cy="140" r="1.8"/><circle cx="190" cy="110" r="1.4"/></g>
  <path d="M0 230 Q150 200 300 236 V300 H0Z" fill="#20284a"/>
  <path d="M20 220 Q150 196 290 214" stroke="#5a3f2a" stroke-width="14" fill="none" stroke-linecap="round"/>
  <g transform="translate(150 158)">
    <ellipse cx="0" cy="12" rx="54" ry="62" fill="#8a6a4a"/>
    <ellipse cx="0" cy="26" rx="34" ry="40" fill="#e6cfa4"/>
    <g fill="#a8845a"><path d="M-14 16 q4 6 8 0 M6 16 q4 6 8 0 M-20 34 q4 6 8 0 M-4 34 q4 6 8 0 M12 34 q4 6 8 0 M-12 52 q4 6 8 0 M4 52 q4 6 8 0" stroke="#a8845a" stroke-width="2.4" fill="none"/></g>
    <path d="M-50 -30 L-38 -64 L-20 -40Z M50 -30 L38 -64 L20 -40Z" fill="#8a6a4a"/>
    <circle cx="-22" cy="-22" r="20" fill="#fff6d0"/><circle cx="22" cy="-22" r="20" fill="#fff6d0"/>
    <circle cx="-22" cy="-22" r="10" fill="#1a1a2a"/><circle cx="22" cy="-22" r="10" fill="#1a1a2a"/>
    <circle cx="-18" cy="-26" r="3.5" fill="#fff"/><circle cx="26" cy="-26" r="3.5" fill="#fff"/>
    <path d="M-7 -6 L0 6 L7 -6Z" fill="#ffb03a"/>
    <path d="M-18 70 l-6 10 M-10 72 l0 10 M10 72 l0 10 M18 70 l6 10" stroke="#ffb03a" stroke-width="4" stroke-linecap="round"/>
  </g>
  <g fill="#3f7a4a"><ellipse cx="54" cy="208" rx="14" ry="7" transform="rotate(-20 54 208)"/><ellipse cx="250" cy="208" rx="14" ry="7" transform="rotate(20 250 208)"/></g>
</g>
<g id="m-koi">
  <rect width="300" height="300" fill="url(#koi-water)"/>
  <g fill="none" stroke="rgba(255,255,255,.25)" stroke-width="2"><circle cx="70" cy="80" r="20"/><circle cx="70" cy="80" r="34"/><circle cx="230" cy="220" r="16"/><circle cx="230" cy="220" r="30"/></g>
  <g transform="translate(110 120) rotate(-30)">
    <path d="M-60 0 q30 -26 70 -14 q20 6 26 14 q-6 8 -26 14 q-40 12 -70 -14z" fill="#fff4ea"/>
    <path d="M-30 -12 q14 -6 24 4 q-10 8 -24 -4z M0 4 q12 -4 20 6 q-12 6 -20 -6z" fill="#ff6a3a"/>
    <path d="M-60 0 l-26 -18 q6 18 0 36z" fill="#ff8a5a"/>
    <circle cx="28" cy="-4" r="3" fill="#1a1a2a"/>
  </g>
  <g transform="translate(200 160) rotate(150)">
    <path d="M-60 0 q30 -26 70 -14 q20 6 26 14 q-6 8 -26 14 q-40 12 -70 -14z" fill="#ffb03a"/>
    <path d="M-36 -10 q14 -6 24 4 q-10 8 -24 -4z" fill="#1a1a2a" opacity=".7"/>
    <path d="M-60 0 l-26 -18 q6 18 0 36z" fill="#ffc86a"/>
    <circle cx="28" cy="4" r="3" fill="#1a1a2a"/>
  </g>
  <g><circle cx="240" cy="70" r="30" fill="#4caf50"/><path d="M240 70 L272 60 L268 82Z" fill="url(#koi-water)"/><circle cx="246" cy="62" r="9" fill="#ff8ab4"/><circle cx="246" cy="62" r="4" fill="#ffe27a"/></g>
  <g><circle cx="60" cy="236" r="34" fill="#43a047"/><path d="M60 236 L92 222 L92 248Z" fill="url(#koi-water)"/></g>
  <circle cx="150" cy="260" r="16" fill="#66bb6a"/>
</g>`;
// small decorative rune marks, one picked per stone
export const RUNES = ['M4 2 L4 14 M4 6 L10 2', 'M2 2 L8 14 L14 2', 'M3 14 L3 2 L11 8 L3 8', 'M8 2 L8 14 M3 6 L13 10', 'M3 3 L13 13 M13 3 L3 13', 'M2 8 L8 2 L14 8 L8 14Z', 'M4 2 L4 14 L12 14', 'M3 2 L13 2 L8 9 L8 14'];
// Water trays: the carved channel for each stone shape (viewBox 0 0 100 100), and the drop and lily on the rim.
export const CHANNELS: Record<string, string> = { o: '', '-': 'M-2 50H102', '|': 'M50 -2V102', L: 'M50 -2Q50 50 102 50', J: 'M50 -2Q50 50 -2 50', '7': 'M-2 50Q50 50 50 102', r: 'M102 50Q50 50 50 102' };
export const DROP = '<path d="M50 12C68 38 78 50 78 64a28 28 0 0 1-56 0C22 50 32 38 50 12Z" fill="#5fd0f0"/><path d="M36 62a15 15 0 0 0 12 17" stroke="#e8fbff" stroke-width="6" fill="none" stroke-linecap="round"/>';
export const LILY = '<g fill="#ff9cc4" stroke="#b84f80" stroke-width="2"><path d="M50 78C22 74 12 56 12 42c16 2 30 14 38 36Z"/><path d="M50 78c28-4 38-22 38-36-16 2-30 14-38 36Z"/><path d="M50 78C30 62 30 36 38 24c12 10 16 30 12 54Z"/><path d="M50 78c20-16 20-42 12-54-12 10-16 30-12 54Z"/></g><path d="M50 80C38 62 40 36 50 18c10 18 12 44 0 62Z" fill="#ffd0e2" stroke="#b84f80" stroke-width="2"/>';
