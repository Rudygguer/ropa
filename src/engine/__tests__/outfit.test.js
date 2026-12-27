import { describe, it, expect } from 'vitest'
import { rateOutfit, suggest, suggestFromHave, EMPTY_HAVE, changeTopType, migrateOutfit, bestShirtStyle, owns, personalPalette, personalContrast, personalFit, colorInfo, beltFor, DEFAULT_OUTFIT, DEFAULT_PROFILE } from '../outfit.js'

const kinds = (r) => r.notes.map((n) => n.kind)

describe('calificación', () => {
  it('un clásico combina bien', () => {
    const r = rateOutfit({ ...DEFAULT_OUTFIT, top: 'blanco', bottom: 'azul-marino', shoes: 'cafe', belt: 'cafe' }, DEFAULT_PROFILE, 'trabajo')
    expect(r.verdict).toBe('bien')
  })
  it('demasiados colores llamativos es mala idea', () => {
    const r = rateOutfit({ ...DEFAULT_OUTFIT, top: 'rojo', bottom: 'verde-bosque', outer: 'mostaza', scarf: 'azul-rey' }, DEFAULT_PROFILE, 'casual')
    expect(kinds(r)).toContain('bad')
    expect(r.verdict).not.toBe('bien')
  })
  it('zapatos negros con cinturón café se marca', () => {
    const r = rateOutfit({ ...DEFAULT_OUTFIT, shoes: 'negro', belt: 'cafe' })
    expect(r.notes.some((n) => n.kind === 'bad' && /cinturón/.test(n.text))).toBe(true)
  })
  it('formal: camiseta y tenis no van', () => {
    const r = rateOutfit({ ...DEFAULT_OUTFIT, topType: 'camiseta', shoes: 'blanco', belt: null }, DEFAULT_PROFILE, 'formal')
    expect(r.notes.filter((n) => n.kind === 'bad').length).toBeGreaterThanOrEqual(2)
    expect(r.verdict).toBe('mal')
  })
  it('acepta tonos personalizados', () => {
    const r = rateOutfit({ ...DEFAULT_OUTFIT, top: '#ff00aa' })
    expect(r.score).toBeGreaterThanOrEqual(0)
    expect(colorInfo('#ff00aa').custom).toBe(true)
  })
})

describe('persona', () => {
  it('contraste alto con piel muy clara y pelo negro; bajo si es calvo sin barba', () => {
    expect(personalContrast({ ...DEFAULT_PROFILE, skin: 'muy-claro', hair: 'negro' })).toBe('alto')
    expect(personalContrast({ ...DEFAULT_PROFILE, bald: true, beard: 'ninguna' })).toBe('bajo')
  })
  it('el subtono cambia qué colores favorecen', () => {
    const warm = personalFit('mostaza', { ...DEFAULT_PROFILE, undertone: 'calido' }).score
    const cool = personalFit('mostaza', { ...DEFAULT_PROFILE, undertone: 'frio' }).score
    expect(warm).toBeGreaterThan(cool)
  })
  it('"No sé" no penaliza por subtono', () => {
    const f = personalFit('azul-rey', { ...DEFAULT_PROFILE, undertone: 'nose' })
    expect(f.why.join(' ')).not.toMatch(/subtono/)
  })
  it('la paleta personal da favoritos y colores a evitar', () => {
    const p = personalPalette({ ...DEFAULT_PROFILE, skin: 'claro', undertone: 'frio', hair: 'negro' })
    expect(p.best.length).toBeGreaterThan(0)
    expect(p.best.every((c) => c.score > 0)).toBe(true)
  })
})

describe('sugerencias', () => {
  it('respeta la prenda fija y da 5 opciones distintas', () => {
    const s = suggest({ bottom: 'beige' }, DEFAULT_PROFILE, 'trabajo')
    expect(s).toHaveLength(5)
    expect(s.every((x) => x.outfit.bottom === 'beige')).toBe(true)
    expect(new Set(s.map((x) => x.outfit.top)).size).toBe(5)
    expect(s[0].score).toBeGreaterThanOrEqual(80)
  })
  it('el cinturón sigue a los zapatos', () => {
    expect(beltFor('cafe')).toBe('cafe')
    expect(beltFor('blanco')).toBe('camel')
  })
})

describe('tengo varias prendas', () => {
  it('sin prendas no hay ideas', () => {
    expect(suggestFromHave(EMPTY_HAVE)).toBe(null)
  })
  it('con una sola prenda da ideas solo para ella', () => {
    const r = suggestFromHave({ ...EMPTY_HAVE, bottom: 'jean' })
    expect(r.each).toEqual([])
    expect(r.together).toHaveLength(5)
  })
  it('si combinan, todas las ideas usan todo lo que tiene', () => {
    const r = suggestFromHave({ ...EMPTY_HAVE, top: 'blanco', bottom: 'azul-marino', shoes: 'cafe' })
    expect(r.fits).toBe(true)
    expect(r.together.length).toBeGreaterThan(1)
    expect(r.together.every(({ outfit: o }) => o.top === 'blanco' && o.bottom === 'azul-marino' && o.shoes === 'cafe')).toBe(true)
  })
  it('si no combinan, dice por qué y da ideas para cada prenda', () => {
    const r = suggestFromHave({ ...EMPTY_HAVE, top: 'azul-marino', bottom: 'negro', shoes: 'camel' })
    expect(r.fits).toBe(false)
    expect(r.problems.length).toBeGreaterThan(0)
    expect(r.each.map((e) => e.key)).toEqual(['top', 'bottom', 'shoes'])
    for (const { key, ideas } of r.each) {
      expect(ideas).toHaveLength(5)
      expect(ideas.every((i) => i.outfit[key] === { top: 'azul-marino', bottom: 'negro', shoes: 'camel' }[key])).toBe(true)
      expect(ideas[0].verdict).toBe('bien')
    }
  })
  it('respeta la camiseta que tiene aunque la ocasión sea formal', () => {
    const r = suggestFromHave({ ...EMPTY_HAVE, top: 'blanco', topType: 'camiseta' }, DEFAULT_PROFILE, 'formal')
    expect(r.together.every((i) => i.outfit.topType === 'camiseta')).toBe(true)
  })
})

describe('camisa encima de camiseta', () => {
  const both = { ...DEFAULT_OUTFIT, topType: 'ambas', top: 'azul-marino', under: 'blanco', shirtOpen: true, bottom: 'beige', shoes: 'cafe', belt: 'cafe' }
  const has = (r, re) => r.notes.some((n) => re.test(n.text))
  it('cambiar de tipo conserva los colores', () => {
    const o = { ...DEFAULT_OUTFIT, ...changeTopType(DEFAULT_OUTFIT, 'ambas', true) }
    expect(o).toMatchObject({ topType: 'ambas', top: 'celeste', under: 'blanco', shirtOpen: true })
    expect(changeTopType(o, 'camisa')).toEqual({ topType: 'camisa', top: 'celeste', under: null })
    expect(changeTopType(o, 'camiseta')).toEqual({ topType: 'camiseta', top: 'blanco', under: null })
    expect(changeTopType({ ...EMPTY_HAVE, topType: 'camiseta', top: 'negro' }, 'ambas')).toMatchObject({ top: null, under: 'negro' })
  })
  it('corrige lo guardado cuando la camiseta iba encima', () => {
    expect(migrateOutfit({ topType: 'ambas', top: 'negro', under: 'blanco' })).toEqual({ topType: 'ambas', top: 'blanco', under: 'negro', shirtOpen: true })
    expect(migrateOutfit(both)).toBe(both)
    expect(migrateOutfit(undefined)).toBe(undefined)
  })
  it('la camiseta cuenta abierta, y cerrada solo si se transparenta', () => {
    expect(has(rateOutfit(both), /dos capas/)).toBe(true)
    expect(has(rateOutfit({ ...both, shirtOpen: false }), /dos capas/)).toBe(false)
    expect(has(rateOutfit({ ...both, top: 'blanco', under: 'negro', shirtOpen: false }), /transparentar/)).toBe(true)
    expect(rateOutfit({ ...both, under: 'rojo', shirtOpen: false }).score).toBe(rateOutfit({ ...both, shirtOpen: false }).score)
  })
  it('sugiere abierta o cerrada según la ocasión y los colores', () => {
    expect(bestShirtStyle(both).open).toBe(true)
    expect(bestShirtStyle(both, DEFAULT_PROFILE, 'trabajo').open).toBe(false)
    expect(bestShirtStyle(both, DEFAULT_PROFILE, 'formal').open).toBe(false)
    expect(bestShirtStyle({ ...both, under: 'negro' }).open).toBe(false) // casi el mismo tono
    expect(bestShirtStyle({ ...both, top: 'blanco', under: 'negro' }).open).toBe(true) // cerrada se transparenta
    expect(bestShirtStyle({ ...both, outer: 'gris', outerType: 'sueter' }).open).toBe(false)
    expect(bestShirtStyle(DEFAULT_OUTFIT)).toBe(null)
  })
  it('las ideas usan las dos prendas y eligen la mejor forma', () => {
    const have = { ...EMPTY_HAVE, topType: 'ambas', top: 'azul-marino', under: 'blanco' }
    const r = suggestFromHave(have)
    expect(r.fits).toBe(true)
    expect(r.together.every(({ outfit: o }) => o.topType === 'ambas' && owns(have, o, 'top') && owns(have, o, 'under'))).toBe(true)
    expect(r.each.map((e) => e.key)).toEqual(['top', 'under'])
    const formal = suggestFromHave(have, DEFAULT_PROFILE, 'formal')
    expect(formal.fits).toBe(true)
    expect(formal.together.every((i) => i.outfit.shirtOpen === false)).toBe(true)
  })
  it('si falta el color de la camiseta, propone varios', () => {
    const r = suggestFromHave({ ...EMPTY_HAVE, topType: 'ambas', top: 'azul-marino', bottom: 'beige' })
    expect(new Set(r.together.map((i) => i.outfit.under)).size).toBeGreaterThan(1)
  })
})

describe('manga corta y buso', () => {
  const has = (r, re, kind) => r.notes.some((n) => re.test(n.text) && n.kind === kind)
  it('manga corta: bien en casual, mal en formal', () => {
    const o = { ...DEFAULT_OUTFIT, shirtSleeve: 'corta' }
    expect(rateOutfit(o).score).toBe(rateOutfit(DEFAULT_OUTFIT).score)
    expect(has(rateOutfit(o, DEFAULT_PROFILE, 'formal'), /manga larga/, 'bad')).toBe(true)
    expect(has(rateOutfit({ ...o, topType: 'camiseta' }, DEFAULT_PROFILE, 'formal'), /manga larga/, 'bad')).toBe(false)
  })
  it('buso: tapa la camisa como el suéter y es informal', () => {
    const o = { ...DEFAULT_OUTFIT, outer: 'azul-marino', outerType: 'buso' }
    expect(rateOutfit(o).score).toBe(rateOutfit({ ...o, outerType: 'sueter' }).score)
    expect(has(rateOutfit(o, DEFAULT_PROFILE, 'formal'), /buso/, 'bad')).toBe(true)
    expect(has(rateOutfit(o, DEFAULT_PROFILE, 'trabajo'), /buso/, 'warn')).toBe(true)
    expect(bestShirtStyle({ ...o, topType: 'ambas', under: 'blanco' }).open).toBe(false)
  })
  it('las ideas respetan lo que tiene y adaptan lo demás', () => {
    const have = { ...EMPTY_HAVE, top: 'blanco', shirtSleeve: 'corta', outer: 'gris', outerType: 'buso' }
    const r = suggestFromHave(have)
    expect(r.together.every(({ outfit: o }) => o.outerType === 'buso' && owns(have, o, 'top') && owns(have, o, 'outer'))).toBe(true)
    const formal = suggestFromHave(have, DEFAULT_PROFILE, 'formal')
    expect(formal.fits).toBe(false)
    expect(formal.each.find((e) => e.key === 'top').ideas.every((i) => i.outfit.outerType === 'chaqueta')).toBe(true)
    expect(formal.each.find((e) => e.key === 'outer').ideas.every((i) => i.outfit.shirtSleeve === 'larga' && !owns(have, i.outfit, 'top'))).toBe(true)
  })
})
