/* Tití, la mascota de DiMonkey: el dibujo y su vida.
   Siempre de frente, color Noche, con las llaves { } flotando a los lados de la cabeza.
   Las reglas del personaje están en la hoja (conceptos/mono/hoja.html).
   Uso: const titi = Titi.mount(svg, { reduce, bubble, line: clave => texto }); titi.play('wave'); titi.setPaused(true); titi.setPerched(true); */
(function () {
  'use strict';

  /* ---------- Colores (Noche) ---------- */
  const C = { fur: ['#6a4bc0', '#3a2a78', '#1f1640'], rim: '#9a7ee0', arm: '#3b2c6b', mask: ['#F6F2FF', '#D9CFF5'], muz: '#2A1F4E', belly: '#E6DDFF' };
  const INK = '#120C24';
  let U = 'ti'; // prefijo de los id del SVG: cada Tití de la página lleva el suyo (opts.id)
  const n2 = v => +v.toFixed(2);
  const clamp01 = v => Math.max(0, Math.min(1, v));

  /* ---------- La boca: 12 puntos = 4 tramos cúbicos cerrados, siempre en el mismo orden,
     así cualquier boca se transforma en cualquier otra. Toda abertura es más ancha que alta. ---------- */
  function mk({ w, y = 147, smile = 3, sl, sr, open = 0, skew = 0, dip = 0 }) {
    const cx = 120 + skew, Ls = sl ?? smile, Rs = sr ?? smile;
    const L = [cx - w / 2, y - Ls], R = [cx + w / 2, y - Rs], T = [cx, y + dip], B = [cx, y + dip + open];
    const t1 = [L[0] + w * .14, L[1] + (T[1] - L[1]) * .85], t2 = [T[0] - w * .22, T[1]];
    const t3 = [T[0] + w * .22, T[1]], t4 = [R[0] - w * .14, R[1] + (T[1] - R[1]) * .85];
    const o1 = [R[0] - w * .02, R[1] + (B[1] - R[1]) * .8], o2 = [B[0] + w * .3, B[1]];
    const o3 = [B[0] - w * .3, B[1]], o4 = [L[0] + w * .02, L[1] + (B[1] - L[1]) * .8];
    const k = Math.min(1, open / 5), lerp = (a, b) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    return [L, t1, t2, T, t3, t4, R, lerp(t4, o1), lerp(t3, o2), B, lerp(t2, o3), lerp(t1, o4)].flat();
  }
  const MOUTHS = {
    calma:    mk({ w: 18, smile: 3.4 }),
    sonrisa:  mk({ w: 22, smile: 4.4, dip: .6, open: 8.5 }),
    risa:     mk({ w: 27, smile: 5.6, dip: .4, open: 10.5 }),
    tierna:   mk({ w: 17, smile: 3.2, dip: .4, open: 5 }),
    oh:       mk({ w: 14, smile: -.4, open: 7.5 }),
    pensando: mk({ w: 10, sl: .4, sr: -1.6, skew: 5 }),
    hablaA:   mk({ w: 17, smile: 2.2, open: 8 }),
    hablaE:   mk({ w: 20, smile: 3, open: 4.6 }),
    hablaU:   mk({ w: 11, smile: 1, open: 5.2 }),
  };
  /* Hablar: la boca sigue las vocales de la frase, a ~7 por segundo (como Gogo) */
  const vowels = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^aeiou .,;:!?…]/g, '');
  function talkMouth(text, t) {
    const v = vowels(text), i = Math.floor(t * 7);
    if (i >= v.length) return null;
    const c = v[i];
    return c === 'a' ? 'hablaA' : c === 'e' || c === 'i' ? 'hablaE' : c === 'o' || c === 'u' ? 'hablaU' : 'calma';
  }
  const talkMs = t => vowels(t).length / 7 * 1000;
  const strip = h => h.replace(/<[^>]+>/g, '');
  function mouthParts(m) {
    const p = i => `${n2(m[(i % 12) * 2])} ${n2(m[(i % 12) * 2 + 1])}`;
    const gap = m[19] - m[7], w = m[12] - m[0];
    return {
      d: `M${p(0)}C${p(1)} ${p(2)} ${p(3)}C${p(4)} ${p(5)} ${p(6)}C${p(7)} ${p(8)} ${p(9)}C${p(10)} ${p(11)} ${p(0)}Z`,
      fo: n2(clamp01((gap - .6) / 2.4)),
      tg: { cx: n2(m[18]), cy: n2(m[19] - 1.3), rx: n2(Math.min(6.5, w * .27)), op: n2(clamp01((gap - 6.5) / 2.5) * clamp01((w - 15) / 4)) },
    };
  }

  /* ---------- Las caras ---------- */
  const FACE = {
    base:     { eyes: 'open',  mouth: 'calma',    blush: .42, smile: .3 },
    sonrisa:  { eyes: 'open',  mouth: 'sonrisa',  blush: .6,  smile: .85 },
    feliz:    { eyes: 'happy', mouth: 'risa',     blush: .7 },
    tierno:   { eyes: 'happy', mouth: 'tierna',   blush: .95 },
    sorpresa: { eyes: 'big',   mouth: 'oh',       blush: .35, brows: 'up' },
    pensando: { eyes: 'open',  mouth: 'pensando', blush: .3,  brows: 'think', look: [-3, -4.2] },
  };
  const BROWS = {
    up:    ['M83 86Q96 77 109 86', 'M131 86Q144 77 157 86'],
    think: ['M84 92Q95 92 106 94', 'M134 87Q145 79 157 85'],
  };
  function eye(cx, cy, F) {
    if (F.eyes === 'happy') return `<path d="M${cx - 11} ${cy + 3}Q${cx} ${cy - 11} ${cx + 11} ${cy + 3}" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
    const r = F.eyes === 'big' ? 15.8 : 14, [px, py] = F.look || [0, 0], sm = F.smile || 0;
    /* Ojos que sonríen: el cachete sube y tapa el borde de abajo con una curva */
    const R1 = r + 1.2, y0 = cy + r * .62, a = n2(Math.sqrt(R1 * R1 - (y0 - cy) ** 2));
    const lid = sm ? `<path d="M${n2(cx - a)} ${n2(y0)}Q${cx} ${n2(cy + r * (.62 - .95 * sm))} ${n2(cx + a)} ${n2(y0)}A${R1} ${R1} 0 0 1 ${n2(cx - a)} ${n2(y0)}Z" fill="url(#${U}m)"/>` : '';
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${INK}"/>
      <g class="pup"><g transform="translate(${px} ${py})">
        <circle cx="${cx}" cy="${cy + 1}" r="${r * .72}" fill="url(#${U}ir)"/>
        <circle cx="${cx}" cy="${cy + 1}" r="${r * .36}" fill="${INK}"/>
        <circle cx="${cx - r * .32}" cy="${cy - r * .36}" r="${r * .32}" fill="#fff"/>
        <circle cx="${cx + r * .34}" cy="${cy + r * .34}" r="${r * .13}" fill="#fff" opacity=".85"/>
        <circle cx="${cx + r * .42}" cy="${cy - r * .44}" r="${r * .09}" fill="#B8F6FF"/>
        ${F.eyes === 'big' ? `<circle cx="${cx + r * .1}" cy="${cy - r * .62}" r="${r * .07}" fill="#fff"/>` : ''}
      </g></g>${lid}`;
  }
  function faceInner(F) {
    const br = F.brows ? `<g stroke="#2A1F4E" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".78"><path d="${BROWS[F.brows][0]}"/><path d="${BROWS[F.brows][1]}"/></g>` : '';
    return `<ellipse cx="74" cy="134" rx="10" ry="5.5" fill="#FF8FB1" opacity="${F.blush}"/><ellipse cx="166" cy="134" rx="10" ry="5.5" fill="#FF8FB1" opacity="${F.blush}"/>
      ${F.blush > .8 ? '<path d="M68 133l3-3M74 134l3-3M160 133l3-3M166 134l3-3" stroke="#FF6F98" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>' : ''}
      <g class="eyes">${eye(96, 110, F)}${eye(144, 110, F)}</g>${br}`;
  }

  /* ---------- Brazos de goma: hombro fijo, mano libre; la curva se arquea para que el brazo
     mida siempre lo mismo (sin codo duro). La mano es un mitón redondo, sin dedos sueltos. ---------- */
  const ARMS = { L: { s: [96, 176], rest: [86, 207], k: -1 }, R: { s: [144, 176], rest: [154, 207], k: 1 } };
  const ARM_LEN = 36;
  /* El codo prefiere ir hacia afuera y abajo. mem guarda hacia qué lado venía doblado (s, de -1 a 1):
     cerca del límite se queda de ese lado, y cuando tiene que cambiar (la mano cruza por debajo
     del hombro) pasa al otro lado en ~0,3 s en vez de saltar. dt = 0 lo pone en su lugar de una. */
  function armD(S, H, k, mem, dt = 0) {
    const dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || .001;
    /* Al dejar de estar estirado se dobla de a poco (en los primeros 6 de recorrido), no de golpe */
    const e = clamp01((ARM_LEN - d) / 6), ease = e * e * (3 - 2 * e);
    const sag = d < ARM_LEN ? Math.min(11, Math.sqrt(3 * d * (ARM_LEN - d) / 8)) * ease : 0;
    const nx = -dy / d, ny = dx / d, score = nx * k + ny * .5;
    let side = score < 0 ? -1 : 1;
    if (mem) {
      if (mem.t !== undefined && Math.abs(score) < .3) side = mem.t;
      mem.t = side;
      if (mem.s === undefined || !dt) mem.s = side;
      else mem.s += Math.sign(side - mem.s) * Math.min(Math.abs(side - mem.s), dt * 7);
      side = mem.s;
    }
    const o = sag * 2 * side;
    return `M${S[0]} ${S[1]}Q${n2((S[0] + H[0]) / 2 + nx * o)} ${n2((S[1] + H[1]) / 2 + ny * o)} ${n2(H[0])} ${n2(H[1])}`;
  }

  const BRACE_L = 'M43 72Q31 72 31 84V98Q31 107 20 107Q31 107 31 116V130Q31 142 43 142';
  const BRACE_R = 'M197 72Q209 72 209 84V98Q209 107 220 107Q209 107 209 116V130Q209 142 197 142';
  const CONF = [['{', '#00E5FF', -74, -44, -40], ['}', '#00E5FF', 76, -40, 40], ['</>', '#C9B2FF', -40, -74, -20], ['•', '#FF6B35', 52, -70, 0],
    ['{ }', '#FFD36B', -92, 6, -30], ['✦', '#FFD36B', 88, 2, 30], ['•', '#00E5FF', -18, -88, 0], ['/', '#FF6B35', 26, -92, 25],
    ['✦', '#C9B2FF', -62, -84, -10], ['}', '#FF6B35', 64, -94, 50], ['{', '#FFD36B', -100, -28, -50], ['•', '#C9B2FF', 100, -34, 0]];
  const esc = t => t.replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function draw() {
    const fur = `url(#${U}f)`;
    const arm = side => {
      const A = ARMS[side], d = armD(A.s, A.rest, A.k);
      return `<g class="arm arm${side}">
        <path class="arim" d="${d}" stroke="${C.rim}" stroke-opacity=".5" stroke-width="15" stroke-linecap="round" fill="none"/>
        <path class="afill" d="${d}" stroke="${C.arm}" stroke-width="12" stroke-linecap="round" fill="none"/>
        <g class="hand">
          <circle cx="${A.rest[0]}" cy="${A.rest[1]}" r="9.5" fill="${C.arm}" stroke="${C.rim}" stroke-opacity=".55" stroke-width="1.6"/>
          <ellipse cx="${A.rest[0] + 2.5 * A.k}" cy="${A.rest[1] - 4}" rx="3.2" ry="1.8" fill="#fff" opacity=".16"/></g></g>`;
    };
    const foot = (side, cx) => `<g class="foot${side}"><ellipse cx="${cx}" cy="222" rx="13" ry="7.5" fill="${C.arm}" stroke="${C.rim}" stroke-opacity=".5" stroke-width="1.5"/></g>`;
    const brace = (side, d, cls) => `<g class="ear${side}"><g class="${cls}"><path d="${d}" stroke="#00E5FF" stroke-width="13" opacity=".2" filter="url(#${U}gl)"/><path d="${d}"/></g></g>`;
    const spark = (x, y, s, c) => `<path class="spark" d="M${x} ${y - 7 * s}L${x + 1.8 * s} ${y - 1.8 * s}L${x + 7 * s} ${y}L${x + 1.8 * s} ${y + 1.8 * s}L${x} ${y + 7 * s}L${x - 1.8 * s} ${y + 1.8 * s}L${x - 7 * s} ${y}L${x - 1.8 * s} ${y - 1.8 * s}Z" fill="${c}"/>`;
    const q = mouthParts(MOUTHS.calma);
    return `<defs>
      <radialGradient id="${U}f" gradientUnits="userSpaceOnUse" cx="92" cy="58" r="150"><stop offset="0" stop-color="${C.fur[0]}"/><stop offset=".5" stop-color="${C.fur[1]}"/><stop offset="1" stop-color="${C.fur[2]}"/></radialGradient>
      <radialGradient id="${U}b" gradientUnits="userSpaceOnUse" cx="104" cy="168" r="70"><stop offset="0" stop-color="${C.fur[0]}"/><stop offset=".55" stop-color="${C.fur[1]}"/><stop offset="1" stop-color="${C.fur[2]}"/></radialGradient>
      <radialGradient id="${U}m" gradientUnits="userSpaceOnUse" cx="104" cy="96" r="80"><stop offset="0" stop-color="${C.mask[0]}"/><stop offset="1" stop-color="${C.mask[1]}"/></radialGradient>
      <radialGradient id="${U}n" gradientUnits="userSpaceOnUse" cx="114" cy="125" r="18"><stop offset="0" stop-color="#4A3A86"/><stop offset="1" stop-color="${C.muz}"/></radialGradient>
      <radialGradient id="${U}ir" cx=".5" cy=".75" r=".7"><stop offset="0" stop-color="#22D3FF"/><stop offset=".55" stop-color="#5B3BFF"/><stop offset="1" stop-color="#1A1040"/></radialGradient>
      <linearGradient id="${U}k" gradientUnits="userSpaceOnUse" x1="0" y1="72" x2="0" y2="142"><stop offset="0" stop-color="#00E5FF"/><stop offset="1" stop-color="#2F7BFF"/></linearGradient>
      <linearGradient id="${U}tp" gradientUnits="userSpaceOnUse" x1="186" y1="178" x2="214" y2="156"><stop offset="0" stop-color="#2F7BFF"/><stop offset="1" stop-color="#00E5FF"/></linearGradient>
      <linearGradient id="${U}sb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7B2FFF"/><stop offset=".5" stop-color="#00E5FF"/><stop offset="1" stop-color="#7B2FFF"/></linearGradient>
      <linearGradient id="${U}rp" gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="0" y2="214"><stop offset="0" stop-color="#7FB9F0"/><stop offset="1" stop-color="#00E5FF"/></linearGradient>
      <filter id="${U}gl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4"/></filter>
      <filter id="${U}gs" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4"/></filter>
      <clipPath id="${U}mc"><path class="mcp" d="${q.d}"/></clipPath>
    </defs>
    <!-- De atrás hacia adelante: la cola (cuelga detrás del columpio), el asiento, el tramo de abajo de las
         cuerdas (las de arriba son del CSS y la unión queda escondida detrás de la cabeza) y Tití, que las agarra.
         El asiento y las cuerdas no se mueven con él; la cola va en una capa .all propia que se mueve igual que la principal. -->
    <g class="all"><g class="breathe">
      <g class="tail">
        <path d="M146 210C194 222 220 196 212 172C206 156 188 158 192 172" stroke="${C.rim}" stroke-opacity=".45" stroke-width="12" stroke-linecap="round" fill="none"/>
        <path d="M146 210C194 222 220 196 212 172C206 156 188 158 192 172" stroke="${fur}" stroke-width="9.5" stroke-linecap="round" fill="none"/>
        <path class="tip" d="M212 172C206 156 188 158 192 172" stroke="#00E5FF" stroke-width="11" stroke-linecap="round" fill="none" opacity=".3" filter="url(#${U}gs)"/>
        <path d="M212 172C206 156 188 158 192 172" stroke="url(#${U}tp)" stroke-width="9.5" stroke-linecap="round" fill="none"/>
      </g>
    </g></g>
    <g class="seat"><rect x="56" y="206" width="128" height="10" rx="5" fill="#00E5FF" opacity=".35" filter="url(#${U}gl)"/>
      <rect x="56" y="206" width="128" height="10" rx="5" fill="url(#${U}sb)"/>
      <rect x="63" y="207.6" width="114" height="2.2" rx="1.1" fill="#fff" opacity=".35"/></g>
    <g class="ropes" stroke-linecap="butt" fill="none">
      <path d="M70 100V207M170 100V207" stroke="#00E5FF" stroke-opacity=".22" stroke-width="7" vector-effect="non-scaling-stroke"/>
      <path d="M70 100V207M170 100V207" stroke="url(#${U}rp)" stroke-width="2" vector-effect="non-scaling-stroke"/></g>
    <g class="all"><g class="breathe">
      ${foot('L', 104)}${foot('R', 136)}
      <path d="M86 196C84 170 100 158 120 158C140 158 156 170 154 196C152 214 138 222 120 222C102 222 88 214 86 196Z" fill="url(#${U}b)" stroke="${C.rim}" stroke-opacity=".45" stroke-width="1.5"/>
      <ellipse cx="120" cy="199" rx="20" ry="16" fill="${C.belly}" opacity=".92"/>
      <ellipse cx="104" cy="172" rx="9" ry="4" fill="#fff" opacity=".14" transform="rotate(-25 104 172)"/>
      <g class="headg">
        <g stroke="url(#${U}k)" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round" fill="none">${brace('L', BRACE_L, 'bob')}${brace('R', BRACE_R, 'bob bob2')}</g>
        <ellipse cx="120" cy="102" rx="66" ry="60" fill="url(#${U}m)" stroke="${C.rim}" stroke-opacity=".45" stroke-width="1.5"/>
        <path d="M55 116C50 64 84 40 120 40C156 40 190 64 185 116C182 84 162 64 144 70C132 74 128 92 120 92C112 92 108 74 96 70C78 64 58 84 55 116Z" fill="${fur}"/>
        <ellipse cx="90" cy="56" rx="19" ry="7.5" fill="#fff" opacity=".17" transform="rotate(-24 90 56)"/>
        <path d="M134 46Q150 50 160 60" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".12"/>
        <path d="M120 121.5C129.5 121.5 135.5 125.5 135.5 131C135.5 136.5 128.5 140 120 140C111.5 140 104.5 136.5 104.5 131C104.5 125.5 110.5 121.5 120 121.5Z" fill="url(#${U}n)"/>
        <ellipse cx="115" cy="125.6" rx="5.6" ry="2.2" fill="#fff" opacity=".28" transform="rotate(-8 115 125.6)"/>
        <ellipse cx="115.2" cy="133.2" rx="2.3" ry="1.6" fill="#1A1033"/><ellipse cx="124.8" cy="133.2" rx="2.3" ry="1.6" fill="#1A1033"/>
        <g class="face">${faceInner(FACE.base)}</g>
        <g class="mouth">
          <path class="mline" d="${q.d}" fill="none" stroke="#24123F" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>
          <path class="mfill" d="${q.d}" fill="#3A0B2B" fill-opacity="${q.fo}"/>
          <ellipse class="mtg" cx="${q.tg.cx}" cy="${q.tg.cy}" rx="${q.tg.rx}" ry="3.4" fill="#FF7D96" opacity="${q.tg.op}" clip-path="url(#${U}mc)"/>
        </g>
      </g>
      ${arm('L')}${arm('R')}
    </g></g>
    ${spark(40, 70, 1.2, '#FFD36B')}${spark(204, 64, 1, '#00E5FF')}${spark(30, 150, .8, '#C9B2FF')}${spark(214, 130, 1.3, '#FFD36B')}${spark(120, 14, 1, '#00E5FF')}
    <g font-family="ui-monospace,Menlo,monospace" font-weight="700" text-anchor="middle">${CONF.map(([t, c, dx, dy, r], i) =>
      `<text class="conf" x="120" y="76" font-size="${t.length > 1 ? 12 : 15}" fill="${c}" style="--dx:${dx}px;--dy:${dy}px;--r:${r}deg;animation-delay:${(.58 + i * .025).toFixed(3)}s">${esc(t)}</text>`).join('')}</g>
    <g class="idea"><circle cx="120" cy="20" r="14" fill="#FFD36B" opacity=".35" filter="url(#${U}gl)"/><circle cx="120" cy="20" r="8.5" fill="#FFE28A"/>
      <ellipse cx="117" cy="17" rx="2.6" ry="1.8" fill="#fff" opacity=".8"/><rect x="115.5" y="27.5" width="9" height="5.5" rx="2" fill="#C9B2FF"/>
      <g stroke="#FFD36B" stroke-width="2.6" stroke-linecap="round"><path d="M120 7V2M129.5 10.5l3.4-3.4M110.5 10.5l-3.4-3.4M133 20h5M107 20h-5"/></g></g>`;
  }

  /* ---------- Poses de las manos (adónde va cada mano; algunas se mueven con el tiempo t, en segundos).
     hold: agarrado de las cuerdas del columpio (x 70 y 170, las mismas del CSS), a la altura
     del hombro, con el codo colgando hacia abajo y afuera. ---------- */
  const TAU = Math.PI * 2, sin = Math.sin;
  const POSES = {
    hold:   () => ({ L: [70, 170], R: [170, 170] }),
    rest:   () => ({ L: [86, 207], R: [154, 207] }),
    wave:   t => ({ L: [65 + 8 * sin(t * TAU * 1.5), 148 + 2.5 * sin(t * TAU * 3)], R: [170, 170] }),
    crouch: () => ({ L: [80, 213], R: [160, 213] }),
    cheer:  t => ({ L: [63, 146 + 6 * sin(t * TAU * 2.2)], R: [177, 146 + 6 * sin(t * TAU * 2.2 + Math.PI)] }),
    think:  t => ({ L: [70, 170], R: [139, 166 + 2 * Math.max(0, sin(t * TAU * 2.2))] }),
    eureka: t => ({ L: [70, 170], R: [175, 141 + 2 * sin(t * TAU * 1.2)] }),
    open:   () => ({ L: [58, 160], R: [182, 160] }),
    tickle: t => ({ L: [112 + 2 * sin(t * TAU * 6), 198], R: [128 - 2 * sin(t * TAU * 6), 198] }),
  };

  /* ---------- Gestos: duración (la misma del CSS) y su línea de tiempo de caras y manos, en fracciones.
     'base' es la pose de reposo del momento: en el columpio, agarrado; sentado en la barra, manos en la falda.
     say: la frase que dice en ese momento (la clave; el texto en cada idioma lo da quien lo monta, opts.line). ---------- */
  const GESTURES = {
    wave:     { dur: 2600, keys: [[0, { f: 'sonrisa', a: 'wave' }], [.1, { say: 'hi' }], [.82, { a: 'base' }], [.86, { f: 'base' }]] },
    party:    { dur: 2400, keys: [[0, { f: 'sonrisa', a: 'crouch' }], [.13, { a: 'cheer' }], [.18, { f: 'feliz', say: 'party' }], [.8, { a: 'base' }], [.86, { f: 'sonrisa' }]] },
    idea:     { dur: 4400, keys: [[0, { f: 'pensando', a: 'think' }], [.55, { f: 'sorpresa' }], [.57, { a: 'eureka' }], [.62, { f: 'feliz', say: 'idea' }], [.88, { a: 'base' }], [.9, { f: 'sonrisa' }]] },
    surprise: { dur: 2600, keys: [[.05, { f: 'sorpresa', a: 'open' }], [.55, { a: 'base' }], [.58, { f: 'sonrisa' }], [.92, { f: 'base' }]] },
    tickle:   { dur: 1800, keys: [[0, { f: 'feliz', a: 'tickle', say: 'tickle' }], [.78, { a: 'base' }], [.86, { f: 'sonrisa' }]] },
  };
  const G_CLASSES = Object.keys(GESTURES).map(g => 'g-' + g);
  const pick = a => a[Math.floor(Math.random() * a.length)];

  function mount(svg, opts = {}) {
    const RM = !!opts.reduce;
    const ID = opts.id || 'ti';
    U = ID; svg.innerHTML = draw();
    svg.classList.add('titi');
    const $ = s => svg.querySelector(s);
    const mEls = { line: $('.mline'), fill: $('.mfill'), clip: $('.mcp'), tg: $('.mtg') };
    const armEl = side => { const g = $('.arm' + side); return { rim: g.querySelector('.arim'), fill: g.querySelector('.afill'), hand: g.querySelector('.hand') }; };
    const aEls = { L: armEl('L'), R: armEl('R') };
    const allEl = $('.all'), headEl = $('.headg'), faceEl = $('.face');

    let paused = false, hidden = false;
    let gesture = null, timers = [], faceNow = 'base', pupNow = '', lastPointer = 0;
    let basePose = 'hold', poseNow = 'hold', poseT0 = performance.now();
    const mouth = { x: MOUTHS.calma.slice(), v: new Array(24).fill(0), goal: 'calma', talk: null };
    const bubble = opts.bubble || null;
    let bubbleTimer = 0;
    const hands = { L: { p: POSES.hold().L, v: [0, 0] }, R: { p: POSES.hold().R, v: [0, 0] } };
    const lag = { y: 0, v: 0 };
    const bend = { L: {}, R: {} };

    /* ---------- Un solo bucle para la boca y las manos; se duerme cuando todo quedó quieto ---------- */
    let raf = 0, last = 0;
    const kick = () => { if (!raf && !hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    function stepMouth(dt, snap) {
      let goal = MOUTHS[mouth.goal], moving = false;
      if (mouth.talk) {
        const m = talkMouth(mouth.talk.text, (performance.now() - mouth.talk.t0) / 1000);
        if (m) { goal = MOUTHS[m]; moving = true; } else mouth.talk = null;
      }
      if (snap) mouth.x = goal.slice();
      else {
        const k = mouth.talk ? 900 : 360, dd = 2 * Math.sqrt(k), steps = Math.max(1, Math.ceil(dt * 240)), h = dt / steps;
        for (let s = 0; s < steps; s++) for (let i = 0; i < 24; i++) {
          mouth.v[i] += (k * (goal[i] - mouth.x[i]) - dd * mouth.v[i]) * h;
          mouth.x[i] += mouth.v[i] * h;
        }
        for (let i = 0; i < 24; i++) if (Math.abs(goal[i] - mouth.x[i]) > .01 || Math.abs(mouth.v[i]) > .01) { moving = true; break; }
        if (!moving) mouth.x = goal.slice();
      }
      const q = mouthParts(mouth.x);
      mEls.line.setAttribute('d', q.d); mEls.fill.setAttribute('d', q.d); mEls.clip.setAttribute('d', q.d);
      mEls.fill.setAttribute('fill-opacity', q.fo);
      mEls.tg.setAttribute('cx', q.tg.cx); mEls.tg.setAttribute('cy', q.tg.cy); mEls.tg.setAttribute('rx', q.tg.rx); mEls.tg.setAttribute('opacity', q.tg.op);
      return moving;
    }
    function stepArms(now, dt, snap) {
      const pose = poseNow === 'base' ? basePose : poseNow;
      const goal = POSES[pose]((now - poseT0) / 1000);
      let moving = gesture !== null;
      /* Arrastre: si el cuerpo salta, las manos se quedan un instante atrás y lo alcanzan */
      let drag = 0;
      if (gesture && !snap) {
        let bodyY = 0;
        const tr = getComputedStyle(allEl).transform;
        if (tr && tr !== 'none') bodyY = new DOMMatrixReadOnly(tr).f;
        const kL = 220, dL = 2 * .42 * Math.sqrt(kL);
        lag.v += (kL * (bodyY - lag.y) - dL * lag.v) * dt; lag.y += lag.v * dt;
        drag = Math.max(-14, Math.min(14, (lag.y - bodyY) * .5));
      }
      const k = 170, c = 2 * .52 * Math.sqrt(k), steps = Math.max(1, Math.ceil(dt * 240)), h = dt / steps;
      for (const side of ['L', 'R']) {
        const H = hands[side], G = [goal[side][0], goal[side][1] + drag];
        if (snap) { H.p = goal[side].slice(); H.v = [0, 0]; continue; }
        for (let s = 0; s < steps; s++) for (let i = 0; i < 2; i++) {
          H.v[i] += (k * (G[i] - H.p[i]) - c * H.v[i]) * h;
          H.p[i] += H.v[i] * h;
        }
        if (Math.hypot(G[0] - H.p[0], G[1] - H.p[1]) > .05 || Math.hypot(H.v[0], H.v[1]) > .05) moving = true;
      }
      for (const side of ['L', 'R']) {
        const A = ARMS[side], H = hands[side].p, E = aEls[side], d = armD(A.s, H, A.k, bend[side], snap ? 0 : dt);
        E.rim.setAttribute('d', d); E.fill.setAttribute('d', d);
        E.hand.setAttribute('transform', `translate(${n2(H[0] - A.rest[0])} ${n2(H[1] - A.rest[1])})`);
      }
      return moving;
    }
    function tick(now) {
      raf = 0;
      const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
      const snap = RM || paused;
      const a = stepMouth(dt, snap), b = stepArms(now, dt, snap);
      if (!snap && (a || b)) raf = requestAnimationFrame(tick);
    }

    function setFace(e) {
      if (e === faceNow) return;
      faceNow = e;
      U = ID; faceEl.innerHTML = faceInner(FACE[e]);
      if (pupNow) faceEl.querySelectorAll('.pup').forEach(p => { p.style.transform = pupNow; });
      mouth.goal = FACE[e].mouth;
      kick();
    }
    function setPose(name) { if (name !== poseNow) { poseNow = name; poseT0 = performance.now(); kick(); } }
    function setPupils(tr) { pupNow = tr; svg.querySelectorAll('.pup').forEach(p => { p.style.transform = tr; }); }

    /* Dice una frase: el globito aparece y la boca la habla */
    function say(key) {
      const html = bubble && opts.line ? opts.line(key) : null;
      if (!html) return;
      bubble.innerHTML = html;
      bubble.classList.add('on');
      const text = strip(html);
      mouth.talk = { text, t0: performance.now() };
      kick();
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(hush, Math.max(1800, talkMs(text) + 1000));
    }
    function hush() { clearTimeout(bubbleTimer); mouth.talk = null; if (bubble) bubble.classList.remove('on'); kick(); }

    function stop() {
      timers.forEach(clearTimeout); timers = [];
      svg.classList.remove(...G_CLASSES);
      gesture = null;
      headEl.style.transform = '';
      setFace('base'); setPose('base');
    }
    /* line: otra frase para el gesto (la clave que se le pasa a opts.line) */
    function play(g, line) {
      const G = GESTURES[g];
      if (!G || paused || RM) return false;
      stop(); hush();
      void svg.getBoundingClientRect(); // reinicia las animaciones del gesto
      gesture = g;
      svg.classList.add('g-' + g);
      for (const [t, a] of G.keys) timers.push(setTimeout(() => {
        if (a.f) setFace(a.f);
        if (a.a) setPose(a.a);
        if (a.say) say(line || a.say);
      }, t * G.dur));
      // Una frase para un gesto que no habla: la dice al principio.
      if (line && !G.keys.some(k => k[1].say)) timers.push(setTimeout(() => say(line), .12 * G.dur));
      timers.push(setTimeout(stop, G.dur));
      kick();
      return true;
    }
    /* En pausa (o con movimiento reducido) no se mueve: al tocarlo solo cambia la cara, sin animación */
    function smile(e, ms) {
      if (gesture) return;
      timers.forEach(clearTimeout); timers = [];
      setFace(e || pick(['sonrisa', 'tierno', 'feliz']));
      if (ms !== 0) timers.push(setTimeout(() => setFace('base'), ms || 1600));
    }

    /* ---------- Vida sola: parpadea, mueve las llaves y mira alrededor si nadie mueve el mouse ---------- */
    const idle = () => !paused && !RM && !hidden;
    (function blinkLoop() {
      setTimeout(() => {
        if (idle() && ['open', 'big'].includes(FACE[faceNow].eyes)) {
          svg.classList.add('blink'); setTimeout(() => svg.classList.remove('blink'), 130);
          if (Math.random() < .25) setTimeout(() => { svg.classList.add('blink'); setTimeout(() => svg.classList.remove('blink'), 120); }, 260);
        }
        blinkLoop();
      }, 2600 + Math.random() * 3400);
    })();
    (function wiggleLoop() {
      setTimeout(() => {
        if (idle() && !gesture) { svg.classList.add('wiggle'); setTimeout(() => svg.classList.remove('wiggle'), 380); }
        wiggleLoop();
      }, 6000 + Math.random() * 6000);
    })();
    (function lookLoop() {
      setTimeout(() => {
        if (idle() && !gesture && faceNow === 'base' && performance.now() - lastPointer > 3000) {
          const [x, y] = pick([[-3.4, -.5], [3.4, -.5], [-2, -3.4], [2.6, 2.6]]);
          setPupils(`translate(${x}px,${y}px)`);
          setTimeout(() => { if (performance.now() - lastPointer > 3000) setPupils(''); }, 1300);
        }
        lookLoop();
      }, 4200 + Math.random() * 3800);
    })();

    /* Sigue el cursor con los ojos y un poquito con la cabeza */
    function look(clientX, clientY) {
      if (RM || hidden) return;
      lastPointer = performance.now();
      const r = svg.getBoundingClientRect();
      const dx = (clientX - (r.left + r.width / 2)) / innerWidth, dy = (clientY - (r.top + r.height * .45)) / innerHeight;
      const k = Math.min(1, Math.hypot(dx, dy) * 4), a = Math.atan2(dy, dx);
      setPupils(`translate(${(Math.cos(a) * 3.4 * k).toFixed(2)}px,${(Math.sin(a) * 3 * k).toFixed(2)}px)`);
      if (!gesture) headEl.style.transform = `rotate(${Math.max(-6, Math.min(6, dx * 14)).toFixed(2)}deg)`;
    }

    stepMouth(0, true); stepArms(performance.now(), 0, true);
    return {
      play,
      smile,
      look,
      busy: () => gesture !== null,
      hush,
      setPaused(v) { paused = v; if (v) { stop(); hush(); } kick(); },
      setPerched(v) { basePose = v ? 'rest' : 'hold'; if (v) hush(); kick(); },
      setHidden(v) { hidden = v; if (!v) kick(); },
    };
  }

  window.Titi = { mount };
})();
