/** Figurín de moda de un hombre de frente (SVG) para probar combinaciones de ropa.
 *  Cada prenda es clicable; la prenda seleccionada se marca con un contorno dorado. */

const GOLD = '#d4af37'

import { useId } from 'react'

/** Convierte "#rgb" o "#rrggbb" a [r, g, b]. */
function toRgb(hex) {
  let h = String(hex || '#888888').replace('#', '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h.slice(0, 6), 16)
  if (Number.isNaN(n)) return [136, 136, 136]
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const toHex = (rgb) => '#' + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')

/** Oscurece (amount < 0) o aclara (amount > 0) un color. amount va de -1 a 1. */
function shade(hex, amount) {
  const rgb = toRgb(hex)
  const target = amount < 0 ? 0 : 255
  const t = Math.abs(amount)
  return toHex(rgb.map((v) => v + (target - v) * t))
}

/** Luminosidad percibida (0 = negro, 1 = blanco). */
function luma(hex) {
  const [r, g, b] = toRgb(hex)
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255
}

/** Colores derivados de una prenda: contorno, pliegues y brillo, legibles en colores muy claros y muy oscuros. */
function tones(hex) {
  const l = luma(hex)
  if (l < 0.18) return { line: shade(hex, 0.32), fold: shade(hex, 0.12), hi: shade(hex, 0.22) }
  if (l > 0.85) return { line: shade(hex, -0.3), fold: shade(hex, -0.1), hi: shade(hex, -0.05) }
  return { line: shade(hex, -0.38), fold: shade(hex, -0.14), hi: shade(hex, 0.18) }
}

/* ---------- Geometría (la mitad izquierda se refleja para la derecha; el centro está en x = 150) ---------- */
const MIRROR = 'translate(300 0) scale(-1 1)'

const P = {
  torso: 'M136 117 Q122 128 101 132 Q91 136 91 147 L98 196 Q106 238 107 268 L104 311 Q150 320 196 311 L193 268 Q194 238 202 196 L209 147 Q209 136 199 132 Q178 128 164 117 Q150 133 136 117 Z',
  shirtOpen: 'M136 117 Q122 128 101 132 Q91 136 91 147 L98 196 Q106 238 106 268 L100 330 Q115 338 131 334 L133 240 L134 160 Z',
  shirtOpenCollar: 'M137 107 Q130 115 121 124 L118 147 L135 158 L135 136 Z',
  teeCenter: 'M136 117 Q150 133 164 117 L166 160 L167 240 L168 314 Q150 317 132 314 L133 240 L134 160 Z',
  teeNeck: 'M138 118 Q150 129 162 118 L150 132 Z',
  sleeveLong: 'M104 131 Q86 135 82 156 Q76 190 74 222 Q70 262 64 303 Q71 309 81 307 Q88 268 92 234 Q99 212 102 190 Z',
  sleeveShort: 'M104 131 Q86 135 82 156 Q77 184 75 211 Q86 219 98 214 L102 190 Z',
  forearm: 'M77 204 Q71 236 71 256 Q66 282 66 306 L78 308 Q86 280 90 252 Q95 230 96 206 Z',
  hand: 'M66.5 303 Q61 313 61.5 325 Q61.5 336 65 342 Q69 346 72 340 Q74 333 74.5 326 Q80 325 80.5 316 Q80 308 78 303 Z',
  shirtCollar: 'M137 107 Q134 116 127 122 L128 145 L149.5 131 Q141 122 137 107 Z',
  pants: 'M104 302 Q150 310 196 302 Q202 340 199 382 Q197 440 190 492 L184 621 Q172 626 160 621 Q161 540 157 470 L151.5 360 L148.5 360 L143 470 Q139 540 140 621 Q128 626 116 621 L110 492 Q103 440 101 382 Q98 340 104 302 Z',
  shoe: 'M118 610 Q129 616 140 610 Q145 626 145 642 Q145 655 135 656 L108 656 Q97 656 98 646 Q102 634 113 625 Z',
  jacketBody: 'M136 112 Q120 127 98 131 Q87 135 87 148 L94 198 Q101 238 101 268 Q98 310 95 345 Q116 354 139 349 Q150 326 148 272 L136 170 Z',
  jacketLapel: 'M136 109 Q129 120 119 133 L111 170 L124 173 L117 184 L148 272 L137 172 Z',
  jacketSleeve: 'M102 130 Q83 134 78 156 Q71 192 69 224 Q65 262 59 299 Q68 306 83 303 Q91 268 96 236 Q102 212 104 190 Z',
  sweaterBody: 'M136 116 Q120 128 99 131 Q88 135 87 148 L94 198 Q102 238 101 270 L98 318 Q150 329 202 318 L199 270 Q198 238 206 198 L213 148 Q212 135 201 131 Q180 128 164 116 Q150 134 136 116 Z',
  sweaterSleeve: 'M103 130 Q83 134 79 156 Q72 192 70 224 Q66 264 61 303 Q70 309 82 306 Q90 270 95 236 Q101 212 104 190 Z',
  busoHood: 'M133 104 Q109 112 117 134 Q132 153 150 154 Q168 153 183 134 Q191 112 167 104 Q166 126 150 136 Q134 126 133 104 Z',
  busoPocket: 'M122 256 L178 256 L191 290 L189 307 L111 307 L109 290 Z',
  belt: 'M104.5 299 Q150 307 195.5 299 L196.5 311 Q150 320 103.5 311 Z',
  beanieCuff: 'M121 37 Q150 31 179 37 Q184 38 184 44 L183 51 Q182 55 177 54 Q150 48 123 54 Q118 55 117 51 L116 44 Q116 38 121 37 Z',
  scarfBand: 'M130 103 Q150 117 170 103 Q181 111 180 128 Q150 148 120 128 Q119 111 130 103 Z',
  scarfTail: 'M153 134 L177 128 L188 236 L161 241 Z',
  scarfTailBack: 'M137 134 L158 137 L149 208 L126 203 Z',
  head: 'M123.5 54 Q122 23 150 22 Q178 23 176.5 54 L175 71 Q173 83 163.5 91.5 Q156 98 150 98 Q144 98 136.5 91.5 Q127 83 125 71 Z',
  hairSide: 'M122.8 65 Q118.5 36 131 25 L139 31 Q128 40 127.5 50 Q127 58 125 65 Z',
  hairTop: 'M125 46 Q117 27 130 16 Q143 3 164 7 Q184 11 180 33 Q179 42 175 47 Q173 38 165 35 Q151 40 139 34 Q130 36 125 46 Z',
  beanie: 'M119 48 Q114 7 150 5 Q186 7 181 48 Z',
  beard: 'M124.3 62 L125 71 Q127 83 136.5 91.5 Q144 98 150 98 Q156 98 163.5 91.5 Q173 83 175 71 L175.7 62 Q172 75 163 78 Q156 75.5 150 77 Q144 75.5 137 78 Q128 75 124.3 62 Z',
  beardFull: 'M123.8 58 L124.5 73 Q126 89 136 99 Q144 107 150 107 Q156 107 164 99 Q174 89 175.5 73 L176.2 58 Q172.5 74 163 77 Q156 74.5 150 76.5 Q144 74.5 137 77 Q127.5 74 123.8 58 Z',
}

/** Siluetas de cada prenda (para el contorno de selección). */
function silhouettes(key, o) {
  const both = (d) => [{ d }, { d, m: true }]
  switch (key) {
    case 'top':
      if (o.open) return [...both(P.shirtOpen), ...both(o.short ? P.sleeveShort : P.sleeveLong)]
      return [{ d: P.torso }, ...both(o.short ? P.sleeveShort : P.sleeveLong)]
    case 'under':
      return [{ d: o.open ? P.teeCenter : P.teeNeck }]
    case 'bottom':
      return [{ d: P.pants }]
    case 'shoes':
      return both(P.shoe)
    case 'belt':
      return [{ d: P.belt }]
    case 'outer':
      return o.outerType !== 'chaqueta'
        ? [...(o.outerType === 'buso' ? [{ d: P.busoHood }] : []), { d: P.sweaterBody }, ...both(P.sweaterSleeve)]
        : [...both(P.jacketBody), ...both(P.jacketSleeve)]
    case 'scarf':
      return [{ d: P.scarfBand }, { d: P.scarfTail }, { d: P.scarfTailBack }]
    case 'hat':
      return [{ d: P.beanie }, { d: P.beanieCuff }]
    default:
      return []
  }
}

/** Desde qué altura del dibujo empieza el segundo color en una prenda de dos colores. */
const SPLIT = { top: 222, under: 222, outer: 226, bottom: 490, shoes: 647, hat: 34, scarf: 186 }

/** Diseño de una prenda: manchas repartidas o mitad de arriba y mitad de abajo. */
function TwoTone({ id, garment, base, second }) {
  if (second.pattern === 'bloques') {
    return (
      <pattern id={id} patternUnits="userSpaceOnUse" x="0" y="0" width="300" height="680">
        <rect width="300" height="680" fill={base} />
        <rect y={SPLIT[garment]} width="300" height="680" fill={second.hexes[0]} />
      </pattern>
    )
  }
  // Las manchas se reparten entre los colores elegidos (hasta tres)
  const spots = [
    'M5 9 Q8 2 16 4 Q24 3 22 11 Q24 18 15 17 Q10 21 6 16 Q2 13 5 9 Z',
    'M30 20 Q35 15 40 20 Q45 25 41 31 Q38 37 32 33 Q25 32 27 26 Q26 22 30 20 Z',
    'M10 30 Q15 26 19 31 Q23 37 17 41 Q11 45 7 39 Q4 34 10 30 Z',
    'M33 4 Q38 2 39 7 Q38 11 34 10 Q30 8 33 4 Z',
    'M26 40 Q30 38 31 42 Q29 45 26 44 Q23 42 26 40 Z',
  ]
  return (
    <pattern id={id} patternUnits="userSpaceOnUse" width="46" height="46" patternTransform={['shoes', 'hat', 'scarf'].includes(garment) ? 'rotate(18) scale(0.55)' : 'rotate(18)'}>
      <rect width="46" height="46" fill={base} />
      {spots.map((d, i) => <path key={d} d={d} fill={second.hexes[i % second.hexes.length]} />)}
    </pattern>
  )
}

function Garment({ id, label, ghost, onSelect, children }) {
  return (
    <g data-garment={id} onClick={() => onSelect?.(id)} style={{ cursor: 'pointer' }} opacity={ghost ? 0.3 : undefined}>
      <title>{label}</title>
      {children}
    </g>
  )
}

/** Dibuja una forma y su reflejo. */
function Pair({ d, ...rest }) {
  return (
    <>
      <path d={d} {...rest} />
      <path d={d} transform={MIRROR} {...rest} />
    </>
  )
}

/** Pieza de tela: color, sombra a los lados, brillo suave y contorno. `pair` dibuja también el reflejo. */
function Cloth({ d, fill, line, shadow, pair }) {
  const Shape = pair ? Pair : 'path'
  return (
    <>
      <Shape d={d} fill={fill} />
      <Shape d={d} fill={shadow} stroke={line} strokeWidth="1.1" />
    </>
  )
}

export default function OutfitFigure({
  skin = '#e0b48f',
  hair = '#3b2a20',
  bald = false,
  beard = 'ninguna',
  beardColor,
  colors = {},
  seconds = {}, // prendas de dos colores: { top: { hexes: ['#...'], pattern: 'manchas' | 'bloques' } }
  topType = 'camisa',
  shirtOpen = true, // con topType 'ambas': camisa abierta o cerrada
  shirtSleeve = 'larga', // manga de la camisa: 'larga' o 'corta'
  outerType = 'chaqueta', // 'chaqueta', 'buso' o 'sueter'
  ghostEmpty = false, // camisa, pantalón y zapatos sin color se ven transparentes
  selected = null,
  onSelect,
}) {
  const none = '#9a9ca2'
  const c = {
    top: colors.top || (ghostEmpty ? none : '#ffffff'),
    under: topType === 'ambas' ? colors.under || (ghostEmpty ? none : '#ffffff') : null,
    bottom: colors.bottom || (ghostEmpty ? none : '#3a4a6b'),
    shoes: colors.shoes || (ghostEmpty ? none : '#3b2a20'),
    outer: colors.outer || null,
    belt: colors.belt || null,
    hat: colors.hat || null,
    scarf: colors.scarf || null,
  }
  const sk = { base: skin, line: shade(skin, -0.38), dark: shade(skin, -0.2), hi: shade(skin, 0.22) }
  const bc = beardColor || hair || shade(skin, -0.5)
  const browColor = bald ? (hair || (beard !== 'ninguna' ? bc : shade(skin, -0.45))) : hair
  const lip = toHex(toRgb(shade(skin, -0.22)).map((v, i) => v + [22, -8, -4][i]))
  const hairHi = shade(hair, luma(hair) < 0.18 ? 0.22 : 0.25)
  const hairLine = shade(hair, luma(hair) < 0.18 ? 0.14 : -0.3)

  const tee = topType === 'camiseta'
  const layered = topType === 'ambas' // camisa encima de la camiseta
  const open = layered && shirtOpen
  const short = tee || shirtSleeve === 'corta'
  const sweater = c.outer && outerType !== 'chaqueta' // buso o suéter: misma silueta
  const buso = outerType === 'buso'
  const jacket = c.outer && outerType === 'chaqueta'

  // Contorno y pliegues de cada prenda
  const t = Object.fromEntries(Object.keys(c).filter((k) => c[k]).map((k) => [k, tones(c[k])]))

  const labels = {
    top: tee ? 'Camiseta' : 'Camisa',
    under: 'Camiseta',
    bottom: 'Pantalón',
    outer: { buso: 'Buso', sueter: 'Suéter' }[outerType] || 'Chaqueta',
    shoes: 'Zapatos',
    belt: 'Cinturón',
    hat: 'Gorro',
    scarf: 'Bufanda',
  }

  const uid = 'fig' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  // Relleno de cada prenda: su color, o un diseño con sus dos colores
  const f = Object.fromEntries(Object.keys(c).map((k) => [k, c[k] && seconds[k] ? `url(#${uid}-${k})` : c[k]]))
  const side = `url(#${uid}-side)` // sombra a los dos lados
  const limb = `url(#${uid}-limb)` // sombra en el lado de adentro (mangas)
  const down = `url(#${uid}-down)` // sombra hacia abajo
  const showHL = selected && (['top', 'bottom', 'shoes'].includes(selected) || c[selected])
  const hl = showHL ? silhouettes(selected, { topType, outerType, open, short }) : []
  const g = (id) => ({ id, label: labels[id], ghost: ghostEmpty && !colors[id], onSelect })
  /** Pliegue o costura: línea fina del tono de la prenda. */
  const seam = (k, w = 1, opacity = 0.75) => ({ stroke: t[k].line, strokeWidth: w, fill: 'none', opacity })
  const soft = { stroke: '#000', strokeWidth: 3, fill: 'none', opacity: 0.07 }

  // Con la camisa abierta, el cinturón va detrás de la camisa
  const beltEl = c.belt && (
    <Garment {...g('belt')}>
      <Cloth d={P.belt} fill={c.belt} line={t.belt.line} shadow={side} />
      <path d="M106 301.5 Q150 309.5 194 301.5 M105.5 308.5 Q150 317 194.5 308.5" {...seam('belt', 0.7, 0.6)} strokeDasharray="2.5 2" />
      <rect x="141" y="302" width="18" height="15.5" rx="2.5" fill="none" stroke="#8f7435" strokeWidth="3.2" />
      <rect x="141" y="302" width="18" height="15.5" rx="2.5" fill="none" stroke="#e2c67c" strokeWidth="1.8" />
      <path d="M150 309.5 L159 309.5" stroke="#e2c67c" strokeWidth="1.8" />
    </Garment>
  )

  return (
    <svg
      viewBox="0 0 300 680"
      width="100%"
      style={{ maxHeight: '74vh', display: 'block', margin: '0 auto', borderRadius: 14 }}
      role="img"
      aria-label="Figura con la combinación de ropa"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <radialGradient id={`${uid}-stage`} cx="0.5" cy="0.42" r="0.62">
          <stop offset="0" stopColor="#8b8e95" />
          <stop offset="0.55" stopColor="#5d6067" />
          <stop offset="1" stopColor="#3a3c42" />
        </radialGradient>
        <radialGradient id={`${uid}-floor`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.5" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-side`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.3" />
          <stop offset="0.24" stopColor="#000" stopOpacity="0.03" />
          <stop offset="0.38" stopColor="#fff" stopOpacity="0.13" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.34" />
        </linearGradient>
        <linearGradient id={`${uid}-limb`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.12" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="0.65" stopColor="#000" stopOpacity="0.06" />
          <stop offset="1" stopColor="#000" stopOpacity="0.38" />
        </linearGradient>
        <linearGradient id={`${uid}-down`} x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.32" />
        </linearGradient>
        {Object.keys(c).filter((k) => c[k] && seconds[k]).map((k) => <TwoTone key={k} id={`${uid}-${k}`} garment={k} base={c[k]} second={seconds[k]} />)}
      </defs>

      {/* Fondo de estudio y sombra en el suelo */}
      <rect width="300" height="680" fill={`url(#${uid}-stage)`} />
      <ellipse cx="150" cy="655" rx="108" ry="15" fill={`url(#${uid}-floor)`} />

      {/* Piel del cuerpo: cuello, antebrazos y manos */}
      <g pointerEvents="none">
        <path d="M137 84 L136.5 112 Q134 118 127 123 L150 148 L173 123 Q166 118 163.5 112 L163 84 Z" fill={sk.base} stroke={sk.line} strokeWidth="1.1" />
        <path d="M137 88 Q150 103 163 88 L163.6 103 Q152 114 137 101 Z" fill={sk.line} opacity="0.45" />
        <path d="M141 113 Q146 122 149 129 M159 113 Q154 122 151 129" stroke={sk.dark} strokeWidth="1.2" fill="none" />
        {short && <Cloth pair d={P.forearm} fill={sk.base} line={sk.line} shadow={limb} />}
        <Cloth pair d={P.hand} fill={sk.base} line={sk.line} shadow={limb} />
        <Pair d="M65.5 328 L66.5 341 M69.5 328 L69.5 342 M74.5 326 Q74.5 319 72 315" stroke={sk.line} strokeWidth="0.9" fill="none" opacity="0.7" />
      </g>

      {/* Zapatos (el pantalón cae encima) */}
      <Garment {...g('shoes')}>
        <Cloth pair d={P.shoe} fill={f.shoes} line={t.shoes.line} shadow={down} />
        <Pair d="M98.5 647 Q120 651 145 647" {...seam('shoes', 1.6, 0.9)} />
        <Pair d="M103 639 Q113 634 124 645" {...seam('shoes', 1)} />
        <Pair d="M121 626 L136 625 M119 631 L136 630 M118 636 L136 635" stroke={t.shoes.hi} strokeWidth="1.6" fill="none" />
        <Pair d="M108 638 Q111 633 116 631" stroke="#fff" strokeWidth="1.6" fill="none" opacity="0.35" />
      </Garment>

      {/* Pantalón */}
      <Garment {...g('bottom')}>
        <path d={P.pants} fill={f.bottom} />
        {/* Cada pierna tiene su propia luz */}
        <Pair d="M104 302 Q127 307 150 306 L148.5 360 L143 470 Q139 540 140 621 Q128 626 116 621 L110 492 Q103 440 101 382 Q98 340 104 302 Z" fill={limb} />
        <path d={P.pants} fill="none" stroke={t.bottom.line} strokeWidth="1.1" />
        <path d="M150 308 L150 360" {...seam('bottom')} />
        <path d="M150 312 Q160 330 151 348" {...seam('bottom', 0.9, 0.6)} />
        <Pair d="M116 307 Q114 326 102 338" {...seam('bottom', 1.1)} />
        <Pair d="M147 362 Q134 372 120 372 M147 369 Q138 380 128 383" {...soft} />
        <Pair d="M112 474 Q124 484 140 476 M113 490 Q124 497 141 490" {...soft} />
        <Pair d="M118 602 Q128 609 139 602 M118 590 Q127 596 139 592" {...soft} strokeWidth="2.4" />
        <Pair d="M125 330 Q124 460 128 618" {...seam('bottom', 0.9, 0.45)} />
        <Pair d="M116.5 615 Q128 620 140 615" {...seam('bottom', 0.8, 0.7)} />
      </Garment>

      {/* Camiseta debajo de la camisa abierta */}
      {open && (
        <Garment {...g('under')}>
          <Cloth d={P.torso} fill={f.under} line={t.under.line} shadow={side} />
          <path d="M136 117 Q150 133 164 117" stroke={t.under.line} strokeWidth="5" fill="none" />
          <path d="M136 117 Q150 133 164 117" stroke={t.under.fold} strokeWidth="3.2" fill="none" />
          <path d="M137 214 Q143 226 142 246 M162 236 Q158 256 160 276" {...soft} />
        </Garment>
      )}
      {open && beltEl}

      {/* Camisa / camiseta */}
      <Garment {...g('top')}>
        {open
          ? <Cloth pair d={P.shirtOpen} fill={f.top} line={t.top.line} shadow={limb} />
          : <Cloth d={P.torso} fill={f.top} line={t.top.line} shadow={side} />}
        <Pair d="M108 214 Q116 226 128 228 M107 262 Q116 274 129 274 M106 284 Q114 294 126 294" {...soft} />
        <Cloth pair d={short ? P.sleeveShort : P.sleeveLong} fill={f.top} line={t.top.line} shadow={limb} />
        <Pair d="M100 176 Q92 184 83 184 M99 188 Q92 196 82 197" {...soft} strokeWidth="2.4" />
        {!short && <Pair d="M76 226 Q82 234 91 232 M75 236 Q81 243 90 240" {...soft} strokeWidth="2.4" />}
        {tee ? (
          <>
            <path d="M136 117 Q150 133 164 117" stroke={t.top.line} strokeWidth="5" fill="none" />
            <path d="M136 117 Q150 133 164 117" stroke={t.top.fold} strokeWidth="3.2" fill="none" />
            <Pair d="M75.5 207 Q86 214 98.5 210" {...seam('top', 0.9)} />
          </>
        ) : (
          <>
            {!open && <path d="M145.5 134 L145.5 316 M154.5 134 L154.5 316" {...seam('top', 0.9, 0.6)} />}
            {open && <Pair d="M129 158 L128 333" {...seam('top', 0.9, 0.6)} />}
            {[154, 180, 206, 232, 258, 284].map((y) => (
              <circle key={y} cx={open ? 169.5 : 150} cy={y} r="1.7" fill={t.top.hi} stroke={t.top.line} strokeWidth="0.8" />
            ))}
            <path d="M172 172 L192 171 L192 192 L182 197 L172 193 Z" {...seam('top', 0.9, 0.7)} />
            <Cloth pair d={open ? P.shirtOpenCollar : P.shirtCollar} fill={f.top} line={t.top.line} shadow={down} />
            {short
              ? <Pair d="M75.5 204 Q86 211 98.5 207" {...seam('top', 0.9)} />
              : <Pair d="M67 288 Q75 293 84.5 291 M78 299 L78.2 299" {...seam('top', 1.1)} />}
          </>
        )}
      </Garment>

      {/* Camisa cerrada: la camiseta apenas se asoma en el cuello */}
      {layered && !open && (
        <Garment {...g('under')}>
          <path d={P.teeNeck} fill={f.under} stroke={t.under.line} strokeWidth="1" />
        </Garment>
      )}

      {!open && beltEl}

      {/* Chaqueta, buso o suéter */}
      {jacket && (
        <Garment {...g('outer')}>
          <Cloth pair d={P.jacketBody} fill={f.outer} line={t.outer.line} shadow={limb} />
          <Pair d="M103 214 Q109 262 105 342" {...seam('outer', 0.9, 0.5)} />
          <Pair d="M146 274 Q132 282 118 280 M145 268 Q132 270 120 264" {...soft} />
          <Pair d="M102 292 L129 295 L128 303 L101 300 Z" {...seam('outer', 1, 0.85)} />
          <path d="M176 194 L193 191 L193.5 196 L176.5 199 Z" {...seam('outer', 1, 0.85)} />
          <Cloth pair d={P.jacketLapel} fill={f.outer} line={t.outer.line} shadow={down} />
          <circle cx="146" cy="279" r="2.6" fill={t.outer.hi} stroke={t.outer.line} strokeWidth="0.9" />
          <circle cx="144" cy="303" r="2.6" fill={t.outer.hi} stroke={t.outer.line} strokeWidth="0.9" />
          <Cloth pair d={P.jacketSleeve} fill={f.outer} line={t.outer.line} shadow={limb} />
          <Pair d="M73 226 Q81 235 94 232 M72 237 Q80 245 93 241 M102 180 Q92 189 80 188" {...soft} strokeWidth="2.6" />
          {[280, 286, 292].map((y) => <Pair key={y} d={`M${83 - (y - 280) * 0.25} ${y} l0.2 0`} stroke={t.outer.hi} strokeWidth="2.6" fill="none" />)}
        </Garment>
      )}
      {sweater && (
        <Garment {...g('outer')}>
          <Cloth d={P.sweaterBody} fill={f.outer} line={t.outer.line} shadow={side} />
          <Pair d="M103 220 Q114 234 130 236 M103 268 Q116 284 134 285 M102 288 Q114 299 128 300" {...soft} />
          <path d="M99 305 Q150 316 201 305" {...seam('outer', 1.1)} />
          {Array.from({ length: 23 }, (_, i) => 103 + i * 4.27).map((x) => {
            const y = 306.5 + 5 * (1 - ((x - 150) / 51) ** 2)
            return <path key={x} d={`M${x} ${y} l0 11`} {...seam('outer', 0.9, 0.5)} />
          })}
          <Cloth pair d={P.sweaterSleeve} fill={f.outer} line={t.outer.line} shadow={limb} />
          <Pair d="M74 226 Q82 235 94 232 M73 237 Q81 245 93 241 M102 180 Q92 189 81 188" {...soft} strokeWidth="2.6" />
          <Pair d="M63.5 289 Q73 295 85.5 292" {...seam('outer', 1.1)} />
          <Pair d="M67 292 L65 304 M72 294 L70 306 M77 294 L75 306 M81.5 293.5 L80 305" {...seam('outer', 0.8, 0.5)} />
          {!buso && (
            <>
              <path d="M135 116 Q150 137 165 116" stroke={t.outer.line} strokeWidth="7.5" fill="none" />
              <path d="M135 116 Q150 137 165 116" stroke={t.outer.fold} strokeWidth="5.5" fill="none" />
            </>
          )}
          {!tee && <Cloth pair d="M137 107 Q134 114 130 119 L132 137 L149 129 Q141 121 137 107 Z" fill={f.top} line={t.top.line} shadow={down} />}
          {buso && (
            <>
              <Cloth d={P.busoPocket} fill={f.outer} line={t.outer.line} shadow={down} />
              <Cloth d={P.busoHood} fill={f.outer} line={t.outer.line} shadow={side} />
              <path d="M124 122 Q134 142 150 145 Q166 142 176 122" {...soft} />
              <path d="M143 151 Q141 170 142 188 M157 151 Q159 168 157 182" stroke={t.outer.line} strokeWidth="3" fill="none" />
              <path d="M143 151 Q141 170 142 188 M157 151 Q159 168 157 182" stroke="#eceae4" strokeWidth="1.7" fill="none" />
            </>
          )}
        </Garment>
      )}

      {/* Bufanda */}
      {c.scarf && (
        <Garment {...g('scarf')}>
          <Cloth d={P.scarfTailBack} fill={f.scarf} line={t.scarf.line} shadow={down} />
          <path d="M127 203 L126 211 M132 204.5 L131 212.5 M138 206 L137 214 M143.5 207 L143 215 M148.5 208 L148 216" stroke={c.scarf} strokeWidth="2" />
          <Cloth d={P.scarfTail} fill={f.scarf} line={t.scarf.line} shadow={side} />
          <path d="M162 241 L163 250 M167.5 240 L168.5 249 M173 239 L174 248 M178.5 238 L180 247 M185 237 L186.5 246" stroke={c.scarf} strokeWidth="2" />
          <path d="M163 150 L168 226 M171 148 L177 224" {...soft} strokeWidth="2.4" />
          <Cloth d={P.scarfBand} fill={f.scarf} line={t.scarf.line} shadow={down} />
          <path d="M124 118 Q150 136 176 118 M131 110 Q150 124 169 110" {...seam('scarf', 1, 0.55)} />
        </Garment>
      )}

      {/* Cabeza */}
      <g pointerEvents="none">
        <Pair d="M124 56 Q117 53 118 62 Q119 72 125.5 73 Z" fill={sk.base} stroke={sk.line} strokeWidth="1.1" />
        <Pair d="M120.5 60 Q123 62 122.5 68" stroke={sk.line} strokeWidth="0.8" fill="none" />
        <Cloth d={P.head} fill={sk.base} line={sk.line} shadow={side} />
        {/* Pómulos y mandíbula */}
        <Pair d="M126 70 Q132 77 138 78 Q132 82 130 84 Q126 78 126 70 Z" fill={sk.line} opacity="0.22" />
        {bald && <ellipse cx="140" cy="33" rx="10" ry="4.5" fill="#fff" opacity="0.28" transform="rotate(-18 140 33)" />}
        {!bald && (
          <>
            <Pair d={P.hairSide} fill={hair} opacity="0.8" />
            {c.hat && <path d="M127 50 Q150 38 173 50 L173 40 L127 40 Z" fill={hair} />}
            {!c.hat && (
              <>
                <path d={P.hairTop} fill={hair} stroke={hairLine} strokeWidth="0.9" />
                <path d="M129 38 Q127 24 141 15 M136 34 Q135 21 151 11 M146 36 Q147 22 163 12 M156 36.5 Q160 24 172 17 M165 35 Q170 28 177 25" stroke={hairHi} strokeWidth="1.3" fill="none" opacity="0.7" />
              </>
            )}
          </>
        )}
        {beard === 'corta' && <path d={P.beard} fill={bc} opacity="0.6" />}
        {beard === 'completa' && (
          <>
            <path d={P.beardFull} fill={bc} />
            <path d="M131 84 Q136 95 143 100 M150 92 L150 103 M169 84 Q164 95 157 100" stroke={shade(bc, luma(bc) < 0.18 ? 0.18 : -0.2)} strokeWidth="1" fill="none" />
          </>
        )}
        {/* Cara */}
        <path d="M130.5 53.5 Q137 48.8 145 52.3 L144.6 54.6 Q137 52 130.5 53.5 Z M169.5 53.5 Q163 48.8 155 52.3 L155.4 54.6 Q163 52 169.5 53.5 Z" fill={browColor} stroke={browColor} strokeWidth="0.8" />
        <Pair d="M132 60.5 Q138 56 144 61 Q138 64 132 60.5 Z" fill="#f7f4ee" />
        <Pair d="M138.2 57.8 a2.5 2.5 0 1 0 0.01 0 Z" fill="#3b2618" />
        <Pair d="M131.5 60.5 Q138 55.6 144.4 61" stroke="#2a1d15" strokeWidth="1.5" fill="none" />
        <circle cx="139" cy="59.3" r="0.8" fill="#fff" />
        <circle cx="162.6" cy="59.3" r="0.8" fill="#fff" />
        <path d="M147.6 60 Q147.5 68 146 73.5 Q148 76 150 75.6 Q152 76 154 73.5" stroke={sk.line} strokeWidth="1.1" fill="none" />
        <path d="M151.5 58 L152.3 70" stroke={sk.hi} strokeWidth="1.6" fill="none" opacity="0.6" />
        <path d="M142 84 Q147 81.5 150 82.8 Q153 81.5 158 84 Q150 90.5 142 84 Z" fill={lip} />
        <path d="M141.5 83.8 Q150 86.3 158.8 83.2" stroke={shade(lip, -0.4)} strokeWidth="1" fill="none" />
      </g>

      {/* Gorro */}
      {c.hat && (
        <Garment {...g('hat')}>
          <Cloth d={P.beanie} fill={f.hat} line={t.hat.line} shadow={side} />
          {[-24, -16, -8, 0, 8, 16, 24].map((x) => (
            <path key={x} d={`M${150 + x * 0.55} ${9 + Math.abs(x) * 0.22} Q${150 + x} 20 ${150 + x * 1.1} 36`} {...seam('hat', 1, 0.5)} />
          ))}
          <Cloth d={P.beanieCuff} fill={f.hat} line={t.hat.line} shadow={side} />
          {Array.from({ length: 13 }, (_, i) => 121.5 + i * 4.75).map((x) => {
            const y = 34.5 + ((x - 150) / 29) ** 2 * 3
            return <path key={x} d={`M${x} ${y + 1.5} l0 ${12.5}`} {...seam('hat', 0.9, 0.55)} />
          })}
        </Garment>
      )}

      {/* Contorno de la prenda seleccionada (encima de todo) */}
      {showHL && (
        <g pointerEvents="none">
          {/* La máscara oculta la parte del trazo que cae dentro de la prenda: queda solo el contorno exterior */}
          <defs>
            <mask id={`${uid}-hl`} maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="680">
              <rect width="300" height="680" fill="#fff" />
              {hl.map((x, i) => <path key={i} d={x.d} transform={x.m ? MIRROR : undefined} fill="#000" />)}
            </mask>
          </defs>
          <g fill="none" mask={`url(#${uid}-hl)`}>
            {hl.map((x, i) => (
              <path key={i} d={x.d} transform={x.m ? MIRROR : undefined} stroke={GOLD} strokeWidth="5" strokeDasharray="8 6">
                <animate attributeName="stroke-dashoffset" from="0" to="-28" dur="1.4s" repeatCount="indefinite" />
              </path>
            ))}
          </g>
        </g>
      )}
    </svg>
  )
}
