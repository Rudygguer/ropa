// Ropa: combina colores de ropa de hombre y dice qué tan bien quedan, según reglas clásicas
// de color y según la persona (tono de piel, subtono, pelo y barba).

// ---------- Colores ----------

/** Colores típicos de ropa. neutro = combina con casi todo. temp = cálido, frío o neutro. */
export const CLOTHES = [
  { id: 'blanco', name: 'blanco', hex: '#f6f6f3', neutro: true, temp: 'neutro' },
  { id: 'crema', name: 'crema', hex: '#ece3cf', neutro: true, temp: 'calido' },
  { id: 'beige', name: 'beige', hex: '#d6c09c', neutro: true, temp: 'calido' },
  { id: 'arena', name: 'caqui', hex: '#b5a077', neutro: true, temp: 'calido' },
  { id: 'camel', name: 'camel', hex: '#b07d48', neutro: true, temp: 'calido' },
  { id: 'cafe', name: 'café', hex: '#6b4a33', neutro: true, temp: 'calido' },
  { id: 'cafe-oscuro', name: 'café oscuro', hex: '#3e2a1e', neutro: true, temp: 'calido' },
  { id: 'verde-oliva', name: 'verde oliva', hex: '#5f6136', neutro: true, temp: 'calido' },
  { id: 'gris-claro', name: 'gris claro', hex: '#c8cacd', neutro: true, temp: 'frio' },
  { id: 'gris', name: 'gris', hex: '#878a90', neutro: true, temp: 'frio' },
  { id: 'gris-oscuro', name: 'gris oscuro', hex: '#45484d', neutro: true, temp: 'frio' },
  { id: 'negro', name: 'negro', hex: '#1b1b1d', neutro: true, temp: 'frio' },
  { id: 'azul-marino', name: 'azul marino', hex: '#1f2a44', neutro: true, temp: 'frio' },
  { id: 'jean', name: 'azul jean', hex: '#3f5c84', neutro: true, temp: 'frio' },
  { id: 'celeste', name: 'celeste', hex: '#9dc3e4', temp: 'frio' },
  { id: 'azul-rey', name: 'azul rey', hex: '#2c55c9', temp: 'frio' },
  { id: 'turquesa', name: 'turquesa', hex: '#2a9086', temp: 'frio' },
  { id: 'verde-bosque', name: 'verde bosque', hex: '#2d5a3c', temp: 'frio' },
  { id: 'verde-menta', name: 'verde menta', hex: '#a9d3b9', temp: 'frio' },
  { id: 'lila', name: 'lila', hex: '#b5a2d4', temp: 'frio' },
  { id: 'morado', name: 'morado', hex: '#55356f', temp: 'frio' },
  { id: 'rosado-palo', name: 'rosado palo', hex: '#e6b8c0', temp: 'frio' },
  { id: 'vinotinto', name: 'vinotinto', hex: '#6c1f2e', temp: 'neutro' },
  { id: 'rojo', name: 'rojo', hex: '#bf3a2f', temp: 'calido' },
  { id: 'terracota', name: 'terracota', hex: '#b2563b', temp: 'calido' },
  { id: 'naranja', name: 'naranja quemado', hex: '#c7672e', temp: 'calido' },
  { id: 'mostaza', name: 'mostaza', hex: '#c69e2a', temp: 'calido' },
  { id: 'amarillo', name: 'amarillo', hex: '#e7c66a', temp: 'calido' },
]

export const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
/** Tono (0-360), saturación y luminosidad (0-1). */
export function hsl(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  let h = 0
  if (d) h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return { h: h * 60, s, l }
}

const CLOTHES_INFO = new Map(CLOTHES.map((c) => [c.id, { ...c, ...hsl(c.hex) }]))
/** Datos de un color: uno de la lista o un tono cualquiera ('#rrggbb'). */
export function colorInfo(id) {
  const c = CLOTHES_INFO.get(id)
  if (c) return c
  const hex = /^#[0-9a-f]{6}$/i.test(id || '') ? id.toLowerCase() : '#888888'
  const t = hsl(hex)
  const neutro = t.s < 0.18 || t.l < 0.14 || t.l > 0.92
  const temp = t.s < 0.12 ? 'neutro' : t.h < 75 || t.h >= 330 ? 'calido' : t.h >= 150 && t.h < 300 ? 'frio' : 'neutro'
  return { id: hex, name: 'tono elegido', hex, neutro, temp, custom: true, ...t }
}
const hueDiff = (a, b) => {
  const d = Math.abs(a - b) % 360
  return d > 180 ? 360 - d : d
}

// ---------- Prendas y ocasiones ----------

export const GARMENTS = {
  top: { name: 'Camisa', optional: false, area: 0.3 },
  under: { name: 'Camiseta', optional: false, area: 0.12 }, // camiseta debajo de la camisa (solo con topType 'ambas')
  bottom: { name: 'Pantalón', optional: false, area: 0.35 },
  outer: { name: 'Chaqueta, buso o suéter', optional: true, area: 0.35 },
  shoes: { name: 'Zapatos', optional: false, area: 0.07 },
  belt: { name: 'Cinturón', optional: true, area: 0.02 },
  hat: { name: 'Gorro', optional: true, area: 0.04 },
  scarf: { name: 'Bufanda', optional: true, area: 0.06 },
}
export const GARMENT_ORDER = ['top', 'under', 'outer', 'bottom', 'shoes', 'belt', 'hat', 'scarf']

/** Lo que va encima: chaqueta (se abre) o buso y suéter (cerrados, tapan la camisa). */
export const OUTER_TYPES = { chaqueta: 'Chaqueta', buso: 'Buso', sueter: 'Suéter' }
const isPullover = (o) => Boolean(o.outer) && (o.outerType === 'sueter' || o.outerType === 'buso')

/** Diseños de una prenda de dos colores. Se guardan en outfit.two: { top: { color: 'blanco', pattern: 'manchas', more: ['rojo'] } }. */
export const PATTERNS = { manchas: 'Manchas', bloques: 'Dos colores' }
/** Segundo color de una prenda ({ color, pattern }), o null si es de un solo color. El cinturón siempre es de uno. */
export function secondOf(o, k) {
  const t = o.two?.[k]
  return t && o[k] && k !== 'belt' && PATTERNS[t.pattern] && t.color !== o[k] ? t : null
}

/** Máximo de colores de manchas en una prenda, además del principal. */
export const MAX_SPOTS = 3
/** Colores adicionales de una prenda, sin repetir: uno en 'bloques' y hasta tres en 'manchas'. */
export function extraColors(o, k) {
  const t = secondOf(o, k)
  if (!t) return []
  const list = t.pattern === 'manchas' ? [t.color, ...(t.more || [])] : [t.color]
  return [...new Set(list)].filter((c) => c !== o[k]).slice(0, MAX_SPOTS)
}

/** Prendas que aplican a un outfit: la camiseta de debajo solo existe si lleva las dos. */
export const garmentsFor = (o) => GARMENT_ORDER.filter((k) => k !== 'under' || o.topType === 'ambas')

/**
 * Cambia entre 'camisa', 'camiseta' y 'ambas' (camisa encima de la camiseta) sin perder los colores elegidos.
 * Con `fill`, la prenda que falte recibe un color que contraste. Devuelve los campos que cambian.
 */
export function changeTopType(o, type, fill = false) {
  if (type === o.topType) return {}
  const other = (id) => (fill ? (id === 'blanco' ? 'azul-marino' : 'blanco') : null)
  // Si la camiseta pasa de ser la prenda de arriba a la de debajo (o al revés), su segundo color va con ella.
  const { top: top2, under: under2, ...rest } = o.two || {}
  const moved = o.topType === 'camiseta' && type === 'ambas' ? { under: top2 } : o.topType === 'ambas' && type === 'camiseta' ? { top: under2 } : { top: top2 }
  const two = top2 || under2 ? { two: { ...rest, ...moved } } : null
  if (type === 'ambas') return { ...two, topType: type, shirtOpen: true, ...(o.topType === 'camisa' ? { under: other(o.top) } : { top: other(o.top), under: o.top }) }
  if (o.topType === 'ambas') return { ...two, topType: type, top: type === 'camisa' ? o.top : o.under, under: null }
  return { topType: type }
}

/** La primera versión de 'ambas' guardaba la camiseta encima: intercambia los colores de esos outfits. */
export function migrateOutfit(o) {
  return o?.topType === 'ambas' && o.shirtOpen === undefined ? { ...o, top: o.under, under: o.top, shirtOpen: true } : o
}

const LEATHER = ['negro', 'cafe-oscuro', 'cafe', 'camel']
/** Colores que se ofrecen para cada prenda (además del selector de cualquier tono). */
export const OPTIONS = {
  top: CLOTHES.map((c) => c.id).filter((id) => id !== 'cafe-oscuro'),
  under: CLOTHES.map((c) => c.id).filter((id) => id !== 'cafe-oscuro'),
  outer: ['azul-marino', 'gris-oscuro', 'gris', 'negro', 'beige', 'camel', 'cafe', 'verde-oliva', 'verde-bosque', 'vinotinto', 'jean', 'crema', 'mostaza', 'terracota', 'azul-rey', 'gris-claro'],
  bottom: ['jean', 'azul-marino', 'negro', 'gris-oscuro', 'gris', 'gris-claro', 'beige', 'arena', 'camel', 'cafe', 'verde-oliva', 'blanco', 'crema', 'vinotinto', 'verde-bosque', 'terracota'],
  shoes: ['negro', 'cafe-oscuro', 'cafe', 'camel', 'blanco', 'gris', 'azul-marino', 'beige'],
  belt: LEATHER,
  hat: ['negro', 'gris-oscuro', 'gris', 'azul-marino', 'beige', 'camel', 'verde-oliva', 'vinotinto', 'mostaza', 'crema'],
  scarf: ['gris', 'gris-oscuro', 'azul-marino', 'camel', 'vinotinto', 'verde-bosque', 'mostaza', 'beige', 'negro', 'terracota', 'crema'],
}

export const OCCASIONS = {
  casual: { name: 'Casual', text: 'Para el día a día: se vale más color y tenis.' },
  trabajo: { name: 'Trabajo', text: 'Oficina o reuniones: colores sobrios y bien combinados.' },
  fiesta: { name: 'Fiesta', text: 'Salida o celebración: un toque de color o un contraste elegante.' },
  formal: { name: 'Formal', text: 'Matrimonio, grado o evento elegante: oscuros, neutros y zapatos de cuero.' },
}

// ---------- Perfil de la persona ----------

export const SKIN_TONES = [
  { id: 'muy-claro', name: 'Muy claro', hex: '#f3d9c8' },
  { id: 'claro', name: 'Claro', hex: '#e6bc9c' },
  { id: 'medio', name: 'Medio / trigueño', hex: '#c69470' },
  { id: 'moreno', name: 'Moreno', hex: '#956446' },
  { id: 'oscuro', name: 'Oscuro', hex: '#5b3a27' },
]
export const HAIR_COLORS = [
  { id: 'negro', name: 'Negro', hex: '#1e1916' },
  { id: 'castano-oscuro', name: 'Castaño oscuro', hex: '#3a291f' },
  { id: 'castano-claro', name: 'Castaño claro', hex: '#7a593c' },
  { id: 'rubio', name: 'Rubio', hex: '#d3b06a' },
  { id: 'pelirrojo', name: 'Pelirrojo', hex: '#a2502b' },
  { id: 'canoso', name: 'Canoso / gris', hex: '#b9b7b3' },
]
export const EYE_COLORS = [
  { id: 'cafe-oscuro', name: 'Café oscuro', hex: '#3b2618' },
  { id: 'cafe', name: 'Café', hex: '#6d4526' },
  { id: 'miel', name: 'Miel', hex: '#a8742c' },
  { id: 'verde', name: 'Verde', hex: '#5c8a4f' },
  { id: 'azul', name: 'Azul', hex: '#4b8cc4' },
  { id: 'gris', name: 'Gris', hex: '#87949d' },
]
export const HAIR_STYLES = { copete: 'Copete', lado: 'De lado', rapado: 'Rapado', rizado: 'Rizado', afro: 'Afro', largo: 'Largo' }
export const BODY_TYPES = { delgado: 'Delgado', promedio: 'Promedio', atletico: 'Atlético', robusto: 'Robusto' }
export const HEIGHTS = { baja: 'Baja', media: 'Media', alta: 'Alta' }
export const UNDERTONES = {
  calido: { name: 'Cálido', text: 'Piel tirando a dorado o durazno. Venas verdosas, te queda mejor lo dorado.' },
  frio: { name: 'Frío', text: 'Piel tirando a rosado. Venas azules o moradas, te queda mejor lo plateado.' },
  neutro: { name: 'Neutro', text: 'Una mezcla: no se nota si las venas son verdes o azules.' },
  nose: { name: 'No sé', text: 'La página calcula solo con tu piel y tu pelo.' },
}
export const BEARDS = { ninguna: 'Sin barba', corta: 'Corta', completa: 'Completa', larga: 'Larga', candado: 'Candado', chivera: 'Chivera', bigote: 'Bigote' }

export const DEFAULT_PROFILE = { skin: 'medio', undertone: 'nose', hair: 'castano-oscuro', bald: false, beard: 'ninguna', beardColor: 'castano-oscuro', hairStyle: 'copete', eyes: 'cafe-oscuro', body: 'promedio', height: 'media' }
export const DEFAULT_OUTFIT = { top: 'celeste', under: null, bottom: 'beige', outer: null, shoes: 'cafe', belt: 'cafe', hat: null, scarf: null, topType: 'camisa', shirtOpen: true, shirtSleeve: 'larga', outerType: 'chaqueta', two: {} }

const skinOf = (p) => SKIN_TONES.find((s) => s.id === p.skin) || SKIN_TONES[2]
const hairOf = (p) => HAIR_COLORS.find((h) => h.id === p.hair) || HAIR_COLORS[1]
const beardOf = (p) => HAIR_COLORS.find((h) => h.id === p.beardColor) || hairOf(p)

/** Colores de la cara (piel, pelo, barba) para el dibujo. */
export function faceColors(p) {
  return { skin: skinOf(p).hex, hair: hairOf(p).hex, beard: beardOf(p).hex, eyes: (EYE_COLORS.find((e) => e.id === p.eyes) || EYE_COLORS[0]).hex }
}

/**
 * Contraste personal: qué tanta diferencia hay entre la piel y el pelo o la barba.
 * 'alto' (piel clara y pelo oscuro, o al revés), 'medio' o 'bajo'.
 */
export function personalContrast(p) {
  const skin = hsl(skinOf(p).hex).l
  const marks = []
  if (!p.bald) marks.push(hsl(hairOf(p).hex).l)
  if (p.beard && p.beard !== 'ninguna') marks.push(hsl(beardOf(p).hex).l)
  if (!marks.length) return 'bajo'
  const d = Math.max(...marks.map((l) => Math.abs(skin - l)))
  return d > 0.5 ? 'alto' : d > 0.28 ? 'medio' : 'bajo'
}

/**
 * Qué tan bien le queda un color cerca de la cara a la persona.
 * Devuelve { score (-2 a 2), why }.
 */
export function personalFit(colorId, p) {
  const c = colorInfo(colorId)
  const skin = hsl(skinOf(p).hex)
  let score = 0
  const why = []
  // Subtono
  if (p.undertone === 'calido' || p.undertone === 'frio') {
    if (c.temp === p.undertone) { score += 1; why.push(p.undertone === 'calido' ? 'es un color cálido, como tu subtono' : 'es un color frío, como tu subtono') }
    else if (c.temp !== 'neutro' && !c.neutro && c.s > 0.25) { score -= 1; why.push('su temperatura es contraria a tu subtono y puede apagarte la cara') }
  }
  // Muy parecido a la piel: te "borra"
  if (Math.abs(c.l - skin.l) < 0.1 && hueDiff(c.h, skin.h) < 25 && c.s < 0.55) { score -= 1; why.push('se parece mucho a tu tono de piel y puedes verte deslavado') }
  // Contraste con la piel
  if (Math.abs(c.l - skin.l) > 0.35) { score += 0.5; why.push('hace buen contraste con tu piel') }
  // Pieles oscuras lucen muy bien colores intensos y claros; pieles muy claras, mejor sin colores chillones pálidos
  if (skin.l < 0.45 && c.s > 0.4 && c.l > 0.35) { score += 0.5; why.push('los colores vivos resaltan en pieles morenas y oscuras') }
  if (skin.l > 0.78 && c.l > 0.85 && !c.neutro) { score -= 0.5; why.push('un color tan pálido se confunde con piel muy clara') }
  // Repite el color del pelo o de la barba
  const marks = []
  if (!p.bald) marks.push(hsl(hairOf(p).hex))
  if (p.beard && p.beard !== 'ninguna') marks.push(hsl(beardOf(p).hex))
  if (marks.some((m) => Math.abs(m.l - c.l) < 0.1 && (m.s < 0.15 || hueDiff(m.h, c.h) < 25))) { score += 0.5; why.push(`repite el color de tu ${p.beard !== 'ninguna' && p.bald ? 'barba' : 'pelo'} y se ve armónico`) }
  if (p.hair === 'canoso' && !p.bald && ['azul-marino', 'gris', 'gris-oscuro', 'vinotinto', 'celeste', 'lila'].includes(c.id)) { score += 0.5; why.push('el pelo canoso luce muy bien con este color') }
  if (p.hair === 'pelirrojo' && !p.bald && ['verde-oliva', 'verde-bosque', 'azul-marino', 'camel', 'crema', 'turquesa'].includes(c.id)) { score += 0.5; why.push('resalta el pelo rojizo') }
  // Ojos claros: un color parecido los hace resaltar
  const near = { verde: ['verde-oliva', 'verde-bosque', 'verde-menta', 'turquesa'], azul: ['celeste', 'azul-rey', 'azul-marino', 'jean'], gris: ['gris', 'gris-claro', 'celeste'], miel: ['mostaza', 'camel', 'verde-oliva'] }[p.eyes]
  if (near?.includes(c.id)) { score += 0.5; why.push('hace resaltar el color de tus ojos') }
  return { score: Math.max(-2, Math.min(2, score)), why }
}

// ---------- Calificación ----------

/** ¿Se ve la camiseta de debajo? Solo con la camisa abierta y sin buso o suéter encima. */
const underShows = (o) => o.topType === 'ambas' && Boolean(o.under) && o.shirtOpen !== false && !(isPullover(o))

/** Prendas que se ven, con su color. */
function worn(outfit) {
  const list = []
  for (const k of garmentsFor(outfit)) {
    if (k === 'under' && !underShows(outfit)) continue
    const id = outfit[k]
    if (!id) continue
    // El buso o suéter tapa la camisa: casi no se ve
    let area = GARMENTS[k].area
    if (k === 'top' && outfit.outer) area = isPullover(outfit) ? 0.03 : 0.12
    if (k === 'under' && outfit.outer) area = 0.06
    if (k === 'top' && underShows(outfit) && !outfit.outer) area = 0.2
    list.push({ k, id, c: colorInfo(id), area, extra: extraColors(outfit, k).map(colorInfo), pattern: secondOf(outfit, k)?.pattern })
  }
  return list
}
const nm = (id) => colorInfo(id).name

/**
 * Califica un outfit. Devuelve { score 0-100, verdict: 'bien'|'cuidado'|'mal', notes: [{ kind, text }] }.
 * kind: 'ok' (bien), 'warn' (cuidado), 'bad' (mejor cambiar) o 'tip' (consejo).
 */
export function rateOutfit(outfit, profile = DEFAULT_PROFILE, occasion = 'casual') {
  const notes = []
  const ok = (text) => notes.push({ kind: 'ok', text })
  const warn = (text) => notes.push({ kind: 'warn', text })
  const bad = (text) => notes.push({ kind: 'bad', text })
  const tip = (text) => notes.push({ kind: 'tip', text })
  const items = worn(outfit)
  // Una prenda de varios colores los aporta todos: más o menos 2/3 el principal y 1/3 los demás
  const shades = items.flatMap((i) => (i.extra.length ? [{ ...i, area: i.area * 0.65 }, ...i.extra.map((c) => ({ ...i, c, area: (i.area * 0.35) / i.extra.length }))] : [i]))
  const main = shades.filter((i) => i.k !== 'shoes' && i.k !== 'belt')
  const get = (k) => items.find((i) => i.k === k)
  const tee = outfit.topType === 'camiseta'
  const under = get('under')

  // 1. Cuántos colores llamativos hay
  const loud = []
  for (const i of main) if (!i.c.neutro && !loud.some((x) => hueDiff(x.c.h, i.c.h) < 20 && Math.abs(x.c.l - i.c.l) < 0.25)) loud.push(i)
  const distinct = new Set(items.flatMap((i) => [i.c.hex, ...i.extra.slice(0, 1).map((c) => c.hex)])).size // un estampado cuenta máximo como dos
  const print = loud.length > 1 && loud[0].pattern === 'manchas' && loud.every((i) => i.k === loud[0].k)
  if (print) ok('Los colores vivos están todos en la prenda con manchas y lo demás es neutro: así se equilibra.')
  else if (loud.length === 0) ok('Todo en colores neutros: es una base segura que nunca falla.')
  else if (loud.length === 1) ok(`Un solo color protagonista (${loud[0].c.name}) sobre neutros: es la regla más fácil para verse bien.`)
  else if (loud.length === 2) {
    const [a, b] = loud
    const d = hueDiff(a.c.h, b.c.h)
    if (d < 35) ok(`${a.c.name} y ${b.c.name} son colores vecinos: combinan de forma suave.`)
    else if (d > 150) {
      if (a.c.s > 0.55 && b.c.s > 0.55 && a.c.l > 0.3 && b.c.l > 0.3) warn(`${a.c.name} y ${b.c.name} son opuestos y los dos muy vivos: chocan. Baja uno a un tono más apagado.`)
      else ok(`${a.c.name} y ${b.c.name} son complementarios: hacen buen contraste.`)
    } else warn(`${a.c.name} y ${b.c.name} no tienen una relación clara. Prueba cambiar uno por un neutro.`)
  } else bad(`Hay ${loud.length} colores llamativos: es demasiado. Deja uno o dos y el resto en neutros (gris, azul marino, beige, blanco…).`)
  if (distinct > 4) warn(`Hay ${distinct} colores distintos. Lo ideal son 3, máximo 4.`)

  // 2. Regla 60-30-10: un color no debería ser todo y fuerte a la vez
  const loudArea = shades.filter((i) => !i.c.neutro).reduce((a, i) => a + i.area, 0)
  if (loudArea > 0.6 && occasion !== 'fiesta') warn('Hay mucho color fuerte. Usa la regla 60-30-10: 60% un neutro, 30% otro y 10% de color de acento.')

  // Prendas con manchas o de dos colores
  const label = (k) => ({
    top: tee ? 'la camiseta' : 'la camisa', under: 'la camiseta', bottom: 'el pantalón', shoes: 'los zapatos', belt: 'el cinturón', hat: 'el gorro', scarf: 'la bufanda',
    outer: outfit.outerType === 'buso' ? 'el buso' : outfit.outerType === 'sueter' ? 'el suéter' : 'la chaqueta',
  })[k]
  const of = (k) => `de ${label(k)}`.replace('de el ', 'del ')
  const spotted = items.filter((i) => i.pattern === 'manchas')
  if (spotted.length > 1) warn(`Hay ${spotted.length} prendas con manchas y compiten entre sí. Deja solo una y el resto liso.`)
  else if (spotted.length === 1) {
    if (occasion === 'formal') warn('Para algo formal van mejor las prendas lisas, sin manchas.')
    else {
      ok(`Las manchas ${of(spotted[0].k)} son el punto de atención y lo demás es liso: así se equilibra.`)
      if (occasion === 'trabajo') tip('En la oficina las manchas se ven mejor si son discretas, con dos colores parecidos.')
    }
  }
  for (const i of items.filter((x) => x.extra.length)) {
    const twin = items.find((x) => x.k !== i.k && i.extra.some((c) => c.hex === x.c.hex))
    if (twin) ok(`El ${twin.c.name} ${of(i.k)} se repite en ${label(twin.k)}: une todo el conjunto.`)
  }

  // 3. Contraste entre arriba y abajo
  const upper = isPullover(outfit) ? get('outer') : get('top')
  const low = get('bottom')
  if (upper && low) {
    const dl = Math.abs(upper.c.l - low.c.l)
    const twoTone = upper.extra.length > 0 || low.extra.length > 0 // el segundo color ya separa las prendas
    const same = !twoTone && (hueDiff(upper.c.h, low.c.h) < 20 || (upper.c.s < 0.15 && low.c.s < 0.15))
    if (dl < 0.07 && same && upper.c.hex !== low.c.hex) warn(`La ${isPullover(outfit) ? 'parte de arriba' : tee ? 'camiseta' : 'camisa'} y el pantalón son casi del mismo tono pero no iguales: parece un error. Mejor que contrasten o que sean idénticos.`)
    else if (dl < 0.07 && same) tip('Arriba y abajo del mismo color: un look monocromático. Funciona si cambias las texturas.')
    else if (dl > 0.25) ok('Buen contraste entre arriba y abajo.')
    const pair = [upper.id, low.id]
    if (!twoTone && pair.includes('negro') && pair.includes('azul-marino')) warn('Negro y azul marino juntos se pueden confundir y parecer un error. Separa con un color claro.')
    if (low.id === 'jean' && upper.id === 'jean') warn('Jean con jean es difícil: si lo usas, que los tonos sean bien distintos.')
  }

  // Camisa encima de la camiseta: abierta se ven las dos, cerrada solo la camisa
  const shirt = get('top')
  if (under && shirt) {
    const dl = Math.abs(under.c.l - shirt.c.l)
    const same = !under.extra.length && !shirt.extra.length && (hueDiff(under.c.h, shirt.c.h) < 20 || (under.c.s < 0.15 && shirt.c.s < 0.15))
    if (same && under.c.hex === shirt.c.hex) tip('Camisa y camiseta del mismo color: con la camisa abierta casi no se nota que son dos prendas.')
    else if (dl < 0.1 && same) warn('La camisa abierta y la camiseta son casi del mismo tono pero no iguales: parece un error. Mejor que contrasten.')
    else if (dl > 0.25) ok('La camisa abierta contrasta con la camiseta: se ven bien las dos capas.')
  } else if (outfit.topType === 'ambas' && outfit.under && shirt && outfit.shirtOpen === false) {
    const inner = colorInfo(outfit.under)
    if (shirt.c.l > 0.8 && inner.l < 0.6) warn(`Con la camisa ${shirt.c.name} cerrada, la camiseta ${inner.name} se puede transparentar. Debajo de una camisa clara va mejor una camiseta blanca.`)
  }

  // 4. Zapatos y cinturón
  const shoes = get('shoes')
  const belt = get('belt')
  if (shoes && belt) {
    if (LEATHER.includes(shoes.id)) {
      if (shoes.id === belt.id) ok('Zapatos y cinturón del mismo color: detalle de alguien que sabe vestirse.')
      else if ((shoes.id === 'negro') !== (belt.id === 'negro')) bad('Zapatos y cinturón no combinan (negro con café). Usa los dos negros o los dos café.')
      else warn('Zapatos y cinturón son café de distinto tono: queda mejor si son del mismo tono.')
    } else tip('Con tenis o zapatos de tela, el cinturón puede ser del color que quieras, mejor discreto.')
  }
  if (shoes && low) {
    if (low.id === 'negro' && ['cafe', 'camel'].includes(shoes.id)) (occasion === 'formal' ? bad : warn)('Pantalón negro con zapatos café claro no queda bien. Con negro van zapatos negros.')
    if (low.id === 'azul-marino' && ['cafe', 'camel', 'cafe-oscuro'].includes(shoes.id)) ok('Azul marino con zapatos café es una combinación clásica y elegante.')
    if (['beige', 'arena', 'verde-oliva', 'crema', 'camel'].includes(low.id) && ['cafe', 'cafe-oscuro'].includes(shoes.id)) ok('Pantalón de tono tierra con zapatos café: combinación clásica.')
    if (['gris', 'gris-oscuro'].includes(low.id) && ['negro', 'cafe-oscuro'].includes(shoes.id)) ok('Gris con zapatos negros o café oscuro: sobrio y elegante.')
    if (low.id === 'jean' && shoes.id === 'blanco' && occasion === 'casual') ok('Jean con tenis blancos: el clásico casual.')
    if (Math.abs(shoes.c.l - low.c.l) < 0.05 && shoes.c.hex !== low.c.hex && shoes.id !== 'negro') tip('Zapatos casi del mismo tono que el pantalón: se ve bien si son claramente más oscuros o claramente distintos.')
  }

  // 5. La ocasión
  if (occasion === 'formal') {
    if (tee) bad('Para algo formal, mejor camisa en lugar de camiseta.')
    if (shoes && ['blanco', 'gris', 'beige'].includes(shoes.id)) bad('Para algo formal van zapatos de cuero negros o café, no tenis.')
    if (!outfit.outer) tip('Para algo formal, una chaqueta o saco oscuro sube mucho el nivel.')
    if (low && ['jean', 'beige', 'arena', 'blanco', 'crema'].includes(low.id)) warn('Para algo formal es mejor un pantalón oscuro (azul marino, gris oscuro o negro).')
    if (loud.some((i) => i.c.s > 0.5 && i.c.l > 0.4)) warn('Para algo formal, mejor colores sobrios: deja el color vivo para la corbata o un detalle.')
  }
  const open = outfit.topType === 'ambas' && outfit.shirtOpen !== false
  if (open && occasion === 'formal') bad('Para algo formal, la camisa va cerrada.')
  if (open && occasion === 'trabajo') warn('Para el trabajo se ve mejor la camisa cerrada.')
  const shortSleeve = !tee && outfit.shirtSleeve === 'corta'
  const buso = Boolean(outfit.outer) && outfit.outerType === 'buso'
  if (occasion === 'formal' && shortSleeve) bad('Para algo formal, la camisa va de manga larga.')
  if (occasion === 'formal' && buso) bad('Un buso es muy informal para esta ocasión: mejor una chaqueta o saco.')
  if (occasion === 'trabajo' && buso) warn('Para el trabajo, un suéter o una chaqueta se ve mejor que un buso.')
  if (occasion === 'trabajo' && shortSleeve) tip('Para reuniones importantes se ve mejor la manga larga; para el día a día o con calor, la corta está bien.')
  if (occasion !== 'formal' && shortSleeve && outfit.outer) tip(`Debajo de ${OUTER_TYPES[outfit.outerType] === 'Chaqueta' ? 'la chaqueta' : 'un buso o suéter'} queda mejor la camisa de manga larga, para que se asomen los puños.`)
  if (occasion === 'trabajo') {
    if (tee) warn('Para el trabajo suele verse mejor una camisa o un suéter.')
    if (loud.length > 1) warn('Para el trabajo, mejor un solo color llamativo.')
  }
  if (occasion === 'casual' && shoes && LEATHER.includes(shoes.id) && tee) tip('Con camiseta también quedan muy bien unos tenis blancos.')
  if (occasion === 'fiesta' && loud.length === 0) tip('Para una fiesta puedes darte un gusto: un color con personalidad en la camisa o la chaqueta.')

  // 6. La persona: colores cerca de la cara
  const face = []
  if (outfit.scarf) face.push(['bufanda', outfit.scarf])
  if (outfit.outer) face.push([(OUTER_TYPES[outfit.outerType] || 'Chaqueta').toLowerCase(), outfit.outer])
  if (!isPullover(outfit)) {
    if (under) face.push(['camiseta', under.id]) // con la camisa abierta, la camiseta queda más cerca de la cara
    face.push([tee ? 'camiseta' : 'camisa', outfit.top])
  }
  if (outfit.hat) face.push(['gorro', outfit.hat])
  const nearest = face[0]
  const el = (label) => (label === 'suéter' || label === 'buso' || label === 'gorro' ? 'el' : 'la')
  const El = (label) => (el(label) === 'el' ? 'El' : 'La')
  if (nearest) {
    const fit = personalFit(nearest[1], profile)
    if (fit.score >= 1) ok(`El color ${el(nearest[0]) === 'el' ? 'del' : 'de la'} ${nearest[0]} (${nm(nearest[1])}) te favorece: ${fit.why[0]}.`)
    else if (fit.score <= -1) warn(`${El(nearest[0])} ${nearest[0]} ${nm(nearest[1])} cerca de la cara puede no favorecerte: ${fit.why[0]}.`)
  }
  for (const [label, id] of face.slice(1)) {
    const fit = personalFit(id, profile)
    if (fit.score <= -1.5) warn(`${El(label)} ${label} ${nm(id)}: ${fit.why[0]}.`)
  }
  const pc = personalContrast(profile)
  if (upper && low) {
    const outfitContrast = Math.abs(upper.c.l - low.c.l)
    if (profile.height === 'baja' && outfitContrast > 0.45) tip('Si quieres verte más alto, usa arriba y abajo tonos más cercanos: un contraste muy fuerte divide la figura.')
    if (pc === 'alto' && outfitContrast < 0.15) tip('Tienes contraste personal alto (piel y pelo o barba muy distintos): te quedan muy bien combinaciones con contraste, como claro con oscuro.')
    if (pc === 'bajo' && outfitContrast > 0.6) tip('Tu contraste personal es suave: un contraste tan fuerte como blanco con negro puede robarte protagonismo. Prueba tonos más cercanos.')
  }

  let score = 100
  for (const n of notes) score -= n.kind === 'bad' ? 30 : n.kind === 'warn' ? 12 : 0
  score = Math.max(0, Math.min(100, score))
  const verdict = score >= 80 ? 'bien' : score >= 55 ? 'cuidado' : 'mal'
  const order = { bad: 0, warn: 1, ok: 2, tip: 3 }
  notes.sort((a, b) => order[a.kind] - order[b.kind])
  return { score, verdict, notes }
}

export const VERDICTS = {
  bien: { icon: '✅', text: 'Combina muy bien' },
  cuidado: { icon: '⚠️', text: 'Se puede, con cuidado' },
  mal: { icon: '❌', text: 'Mejor cambiar algo' },
}

// ---------- Sugerencias ----------

/** Cinturón que va con unos zapatos. */
export const beltFor = (shoes) => (LEATHER.includes(shoes) ? shoes : shoes === 'blanco' || shoes === 'beige' ? 'camel' : 'negro')

/**
 * Con camisa encima de camiseta: ¿mejor abierta o cerrada? Compara el puntaje de las dos formas y,
 * si empatan, decide por la ocasión. Devuelve null si no lleva las dos prendas, o { open, why, rating }.
 */
export function bestShirtStyle(outfit, profile = DEFAULT_PROFILE, occasion = 'casual') {
  if (outfit.topType !== 'ambas' || !outfit.top || !outfit.under) return null
  const opened = rateOutfit({ ...outfit, shirtOpen: true }, profile, occasion)
  const closed = rateOutfit({ ...outfit, shirtOpen: false }, profile, occasion)
  const pick = (open, why) => ({ open, why, rating: open ? opened : closed })
  if (occasion === 'formal') return pick(false, 'para algo formal la camisa va cerrada.')
  if (isPullover(outfit)) return pick(false, 'debajo del buso o suéter la camisa se ve más ordenada cerrada.')
  if (opened.score !== closed.score) {
    const open = opened.score > closed.score
    const [win, lose] = open ? [opened, closed] : [closed, opened]
    const isProblem = (n) => n.kind === 'bad' || n.kind === 'warn'
    const problem = lose.notes.find((n) => isProblem(n) && !win.notes.some((w) => w.text === n.text))
    return pick(open, problem ? `${open ? 'cerrada' : 'abierta'} tiene este problema: ${problem.text}` : 'así combina mejor con el resto.')
  }
  if (occasion === 'trabajo') return pick(false, 'para el trabajo se ve más ordenada.')
  if (colorInfo(outfit.top).hex === colorInfo(outfit.under).hex && !secondOf(outfit, 'top') && !secondOf(outfit, 'under')) return pick(false, 'son del mismo color y abierta casi no se nota la camiseta.')
  return pick(true, 'los colores combinan y se luce la camiseta de debajo.')
}

/**
 * Mejores combinaciones dejando fijas una o varias prendas. `fixed` es { prenda: color },
 * por ejemplo { top: 'celeste', shoes: 'cafe' }. Devuelve hasta `n` outfits ordenados por puntaje,
 * cada uno { outfit, score, verdict, notes }.
 */
export function suggest(fixed, profile = DEFAULT_PROFILE, occasion = 'casual', base = DEFAULT_OUTFIT, n = 10) {
  const pick = (k) => (fixed[k] ? [fixed[k]] : null)
  const tops = pick('top') || ['blanco', 'celeste', 'gris-claro', 'azul-marino', 'negro', 'crema', 'verde-oliva', 'vinotinto', 'rosado-palo', 'mostaza', 'verde-bosque', 'terracota', 'lila', 'jean', 'camel']
  const bottoms = pick('bottom') || ['jean', 'azul-marino', 'negro', 'gris-oscuro', 'gris', 'beige', 'arena', 'verde-oliva', 'blanco', 'cafe']
  const shoesL = pick('shoes') || ['negro', 'cafe-oscuro', 'cafe', 'camel', 'blanco']
  const outers = pick('outer') || (occasion === 'formal' ? ['azul-marino', 'gris-oscuro', 'negro', 'camel', 'gris'] : [null, 'azul-marino', 'gris-oscuro', 'camel', 'verde-oliva', 'jean', 'beige', ...(fixed.top && fixed.bottom ? ['negro', 'gris', 'vinotinto', 'cafe'] : [])])
  // En trabajo o formal se propone camisa, pero si la persona ya tiene la de arriba se respeta.
  const topType = !fixed.top && !fixed.under && (occasion === 'formal' || occasion === 'trabajo') ? 'camisa' : base.topType
  const unders = topType !== 'ambas' ? [null] : pick('under') || ['blanco', 'negro', 'gris-claro', 'gris', 'azul-marino']
  // Lo que la persona no marcó se adapta a la ocasión: formal pide manga larga, y ni formal ni trabajo piden buso.
  const shirtSleeve = !fixed.top && occasion === 'formal' ? 'larga' : base.shirtSleeve
  const outerType = !fixed.outer && base.outerType === 'buso' && (occasion === 'formal' || occasion === 'trabajo') ? 'chaqueta' : base.outerType
  // El segundo color solo se conserva en las prendas fijas y en los accesorios que ya lleva
  const two = Object.fromEntries(Object.entries(base.two || {}).filter(([k]) => fixed[k] || k === 'hat' || k === 'scarf'))
  const res = []
  for (const under of unders) for (const top of tops) for (const bottom of bottoms) for (const shoes of shoesL) for (const outer of outers) {
    if (!fixed.top && top === bottom) continue
    if (top === under && !(fixed.top && fixed.under)) continue
    const outfit = {
      ...base,
      top, under, bottom, shoes, outer, topType, shirtSleeve, outerType, two,
      belt: fixed.belt || (base.belt === null ? null : beltFor(shoes)),
      hat: fixed.hat || base.hat,
      scarf: fixed.scarf || base.scarf,
    }
    // Con camisa y camiseta, se propone la forma (abierta o cerrada) que quede mejor
    const style = bestShirtStyle(outfit, profile, occasion)
    if (style) outfit.shirtOpen = style.open
    const r = style ? style.rating : rateOutfit(outfit, profile, occasion)
    // Pequeño premio a lo que favorece a la persona cerca de la cara
    const face = isPullover(outfit) ? outer : underShows(outfit) ? under : top
    const bonus = personalFit(face, profile).score * 3
    const goods = r.notes.filter((x) => x.kind === 'ok').length
    res.push({ outfit, score: r.score, verdict: r.verdict, notes: r.notes, rank: r.score + bonus + goods * 1.5 })
  }
  res.sort((a, b) => b.rank - a.rank)
  // Variedad: no repetir la misma camisa y pantalón (si los dos están fijos, varían zapatos y chaqueta)
  const bothFixed = fixed.top && fixed.bottom
  const out = []
  const seen = new Set()
  for (const { outfit: o, ...r } of res) {
    const key = bothFixed ? (o.under && !fixed.under ? o.under : `${o.shoes}|${o.outer}`) : `${o.top}|${o.bottom}`
    const keyTop = `t:${o.top}`
    if (seen.has(key) || (!fixed.top && seen.has(keyTop) && out.length < n - 1)) continue
    seen.add(key)
    seen.add(keyTop)
    out.push({ outfit: o, ...r })
    if (out.length >= n) break
  }
  // Si con tantas prendas fijas quedan pocas distintas, se completa con las siguientes mejores
  const chosen = new Set(out.map((x) => x.outfit))
  for (const { rank: _rank, ...x } of res) {
    if (out.length >= n) break
    if (!chosen.has(x.outfit)) out.push(x)
  }
  return out
}

/** Prendas que la persona tiene al empezar: ninguna. */
export const EMPTY_HAVE = { ...Object.fromEntries(GARMENT_ORDER.map((k) => [k, null])), topType: 'camisa', shirtOpen: true, shirtSleeve: 'larga', outerType: 'chaqueta', two: {} }

/** ¿La prenda k de este outfit es una de las que la persona tiene? */
export function owns(have, outfit, k) {
  let mine = k // en qué prenda de `have` está guardada
  if (k === 'top' && have.topType !== outfit.topType) {
    if (have.topType !== 'ambas') return false
    if (outfit.topType === 'camiseta') mine = 'under'
  }
  if (have[mine] !== outfit[k]) return false
  if (k === 'top' && outfit.topType !== 'camiseta' && have.shirtSleeve !== outfit.shirtSleeve) return false
  if (k === 'outer' && have.outerType !== outfit.outerType) return false
  return secondOf(have, mine)?.pattern === secondOf(outfit, k)?.pattern && extraColors(have, mine).join() === extraColors(outfit, k).join()
}

/**
 * "Tengo esto, ¿qué me pongo?" con una o varias prendas. Devuelve null si no hay ninguna, o:
 * - together: outfits que usan todas las prendas a la vez
 * - fits: si todas juntas combinan bien
 * - problems: avisos del mejor outfit con todas juntas
 * - each: [{ key, ideas }] con ideas para cada prenda por separado (vacío si solo hay una)
 */
export function suggestFromHave(have, profile = DEFAULT_PROFILE, occasion = 'casual') {
  const keys = garmentsFor(have).filter((k) => have[k])
  if (!keys.length) return null
  const base = { ...DEFAULT_OUTFIT, topType: have.topType, shirtSleeve: have.shirtSleeve, outerType: have.outerType, two: have.two }
  const ideasFor = (ks) => suggest(Object.fromEntries(ks.map((k) => [k, have[k]])), profile, occasion, base)
  const together = ideasFor(keys)
  return {
    together,
    fits: together[0].verdict === 'bien',
    problems: together[0].notes.filter((x) => x.kind === 'bad' || x.kind === 'warn'),
    each: keys.length > 1 ? keys.map((key) => ({ key, ideas: ideasFor([key]) })) : [],
  }
}

/** Paleta personal: los colores que más favorecen cerca de la cara y los que conviene evitar. */
export function personalPalette(profile) {
  const rated = CLOTHES.map((c) => ({ ...c, ...personalFit(c.id, profile) }))
  const sorted = [...rated].sort((a, b) => b.score - a.score)
  return {
    best: sorted.filter((c) => c.score > 0).slice(0, 8),
    avoid: sorted.filter((c) => c.score < 0).reverse().slice(0, 5),
    contrast: personalContrast(profile),
  }
}
