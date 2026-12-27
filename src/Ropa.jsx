import { useEffect, useMemo, useRef, useState } from 'react'
import OutfitFigure from './components/OutfitFigure.jsx'
import {
  CLOTHES, GARMENTS, GARMENT_ORDER, OPTIONS, OCCASIONS, SKIN_TONES, HAIR_COLORS, HAIR_STYLES, EYE_COLORS, BODY_TYPES, HEIGHTS, UNDERTONES, BEARDS, VERDICTS,
  DEFAULT_PROFILE, DEFAULT_OUTFIT, EMPTY_HAVE, OUTER_TYPES, PATTERNS, MAX_SPOTS, secondOf, extraColors, colorInfo, faceColors, rateOutfit, suggest, suggestFromHave, garmentsFor, changeTopType, migrateOutfit, bestShirtStyle, owns, personalPalette, beltFor,
} from './engine/outfit.js'

const KEY = 'ropa.v1'

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY))
    if (raw?.outfit && raw?.profile) {
      return {
        profile: { ...DEFAULT_PROFILE, ...raw.profile },
        outfit: { ...DEFAULT_OUTFIT, ...migrateOutfit(raw.outfit) },
        occasion: OCCASIONS[raw.occasion] ? raw.occasion : 'casual',
        saved: Array.isArray(raw.saved) ? raw.saved.map((x) => ({ ...x, outfit: migrateOutfit(x.outfit) })) : [],
        avatarReady: raw.avatarReady === true,
        have: { ...EMPTY_HAVE, ...migrateOutfit(raw.have) },
      }
    }
  } catch { /* datos dañados: empezar de cero */ }
  return { profile: DEFAULT_PROFILE, outfit: DEFAULT_OUTFIT, occasion: 'casual', saved: [], avatarReady: false, have: EMPTY_HAVE }
}

const hexOf = (id) => colorInfo(id).hex
const nameOf = (id) => colorInfo(id).name
const garmentName = (k, outfit) => {
  if (k === 'top') return outfit.topType === 'camiseta' ? 'Camiseta' : outfit.shirtSleeve === 'corta' ? 'Camisa manga corta' : 'Camisa'
  if (k === 'outer') return outfit.outer ? OUTER_TYPES[outfit.outerType] || 'Chaqueta' : 'Chaqueta o buso'
  return GARMENTS[k].name
}

/** Color de una prenda en palabras: "negro", "negro con manchas en blanco y rojo" o "negro y blanco". */
const colorText = (o, k) => {
  const extra = extraColors(o, k).map(nameOf)
  if (!extra.length) return nameOf(o[k])
  const list = extra.length > 1 ? `${extra.slice(0, -1).join(', ')} y ${extra.at(-1)}` : extra[0]
  return secondOf(o, k).pattern === 'manchas' ? `${nameOf(o[k])} con manchas en ${list}` : `${nameOf(o[k])} y ${list}`
}
/** Fondo del puntico de color; partido en franjas si la prenda tiene varios colores. */
const dotStyle = (o, k) => {
  const all = [o[k], ...extraColors(o, k)].map(hexOf)
  const step = 100 / all.length
  return { background: all.length > 1 ? `linear-gradient(135deg, ${all.map((c, i) => `${c} ${i * step}% ${(i + 1) * step}%`).join(', ')})` : all[0] }
}
/** Colores adicionales para el muñeco. */
const figureSeconds = (o) => Object.fromEntries(GARMENT_ORDER.filter((k) => secondOf(o, k)).map((k) => [k, { hexes: extraColors(o, k).map(hexOf), pattern: secondOf(o, k).pattern }]))
/** Color principal de cada prenda para el muñeco. */
const figureColors = (o) => Object.fromEntries(GARMENT_ORDER.map((k) => [k, o[k] ? hexOf(o[k]) : null]))
/** Copia de `two` sin la prenda k. */
const withoutTwo = (o, k) => Object.fromEntries(Object.entries(o.two || {}).filter(([x]) => x !== k))

/** Fila de cuadritos con los colores de un outfit. */
function Swatches({ outfit }) {
  return (
    <span className="ropa-sw">
      {GARMENT_ORDER.filter((k) => outfit[k]).map((k) => (
        <span key={k} className="ropa-dot" style={dotStyle(outfit, k)} title={`${garmentName(k, outfit)}: ${colorText(outfit, k)}`} />
      ))}
    </span>
  )
}

function Chip({ id, on, onClick, label }) {
  return (
    <button type="button" className={`ropa-chip${on ? ' on' : ''}`} onClick={onClick} title={label || nameOf(id)} aria-label={label || nameOf(id)} aria-pressed={on}>
      <span className="ropa-dot big" style={{ background: hexOf(id) }} />
      <span>{label || nameOf(id)}</span>
    </button>
  )
}

/** Pestañas de prendas con sus tipos y colores. Lo usan el muñeco principal y "Tengo esto". */
function GarmentEditor({ outfit, sel, onSelect, onColor, onPatch, canRemove, onAdd, emptyText }) {
  const current = outfit[sel]
  const two = current && sel !== 'belt' ? outfit.two?.[sel] : null
  const setTwo = (patch) => onPatch({ two: { ...outfit.two, [sel]: { color: current === 'blanco' ? 'negro' : 'blanco', ...two, ...patch } } })
  // Colores de las manchas: el primero va en `color` y los demás en `more`
  const [spot, setSpot] = useState(0)
  const spots = two ? (two.pattern === 'manchas' ? [two.color, ...(two.more || [])] : [two.color]) : []
  const active = Math.min(spot, spots.length - 1)
  const setSpots = ([color, ...more]) => setTwo(two.pattern === 'manchas' ? { color, more } : { color })
  const paintSpot = (id) => setSpots(spots.map((c, i) => (i === active ? id : c)))
  const addSpot = () => {
    setSpots([...spots, ['blanco', 'gris', 'rojo', 'azul-rey', 'beige'].find((c) => c !== current && !spots.includes(c))])
    setSpot(spots.length)
  }
  const setType = (id) => {
    if (sel === 'outer') return onPatch({ outerType: id, ...(onAdd && !current ? { outer: OPTIONS.outer[0] } : null) })
    onPatch(changeTopType(outfit, id, Boolean(onAdd)))
    if (id !== 'ambas') onSelect('top')
  }
  const types = sel === 'top' || sel === 'under' ? ['topType', [['camisa', 'Camisa'], ['camiseta', 'Camiseta'], ['ambas', 'Las dos']]]
    : sel === 'outer' ? ['outerType', Object.entries(OUTER_TYPES)] : null
  return (
    <>
      <div className="ropa-garments" role="tablist" aria-label="Prenda">
        {garmentsFor(outfit).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={sel === k} className={`ropa-garment${sel === k ? ' on' : ''}`} onClick={() => onSelect(k)}>
            <span className={`ropa-dot${outfit[k] ? '' : ' none'}`} style={outfit[k] ? dotStyle(outfit, k) : null} />
            {garmentName(k, outfit)}
          </button>
        ))}
      </div>
      <div className="ropa-editor">
        <div className="row-between">
          <strong>{garmentName(sel, outfit)}: {current ? colorText(outfit, sel) : emptyText}</strong>
          {canRemove(sel) && current && <button type="button" className="btn ghost small" onClick={() => onPatch({ [sel]: null, two: withoutTwo(outfit, sel) })}>Quitar</button>}
          {onAdd && canRemove(sel) && !current && <button type="button" className="btn small" onClick={() => onAdd(sel)}>Ponérmela</button>}
        </div>
        {types && (
          <div className="seg" role="group" aria-label="Tipo de prenda">
            {types[1].map(([id, label]) => (
              <button key={id} type="button" className={outfit[types[0]] === id ? 'on' : ''} onClick={() => setType(id)}>{label}</button>
            ))}
          </div>
        )}
        {sel === 'top' && outfit.topType !== 'camiseta' && (
          <div className="seg" role="group" aria-label="Manga de la camisa">
            {[['larga', 'Manga larga'], ['corta', 'Manga corta']].map(([id, label]) => (
              <button key={id} type="button" className={outfit.shirtSleeve === id ? 'on' : ''} onClick={() => onPatch({ shirtSleeve: id })}>{label}</button>
            ))}
          </div>
        )}
        {types && outfit.topType === 'ambas' && sel !== 'outer' && (
          <>
            {onAdd && (
              <div className="seg" role="group" aria-label="Cómo llevar la camisa">
                {[[true, 'Abierta'], [false, 'Cerrada']].map(([open, label]) => (
                  <button key={label} type="button" className={outfit.shirtOpen === open ? 'on' : ''} onClick={() => onPatch({ shirtOpen: open })}>{label}</button>
                ))}
              </div>
            )}
            <p className="hint">La camisa va encima de la camiseta. Elige el color de cada una en los botones Camisa y Camiseta.{onAdd ? '' : ' En las ideas te digo si es mejor llevarla abierta o cerrada.'}</p>
          </>
        )}
        {current && sel !== 'belt' && (
          <div className="seg wrap" role="group" aria-label="Diseño de la prenda">
            <button type="button" className={two ? '' : 'on'} onClick={() => onPatch({ two: withoutTwo(outfit, sel) })}>Un color</button>
            {Object.entries(PATTERNS).map(([id, label]) => (
              <button key={id} type="button" className={two?.pattern === id ? 'on' : ''} onClick={() => setTwo({ pattern: id })}>{label}</button>
            ))}
          </div>
        )}
        {two && <strong>Color principal</strong>}
        <div className="ropa-chips">
          {OPTIONS[sel].map((id) => <Chip key={id} id={id} on={current === id} onClick={() => onColor(sel, id)} />)}
          <label className="ropa-chip custom" title="Cualquier otro tono">
            <input type="color" value={current ? hexOf(current) : '#888888'} onChange={(e) => onColor(sel, e.target.value)} />
            <span>Otro tono</span>
          </label>
        </div>
        {two && (
          <>
            <strong>{two.pattern === 'manchas' ? 'Colores de las manchas' : 'Segundo color'}</strong>
            {two.pattern === 'manchas' && (
              <div className="ropa-spots" role="group" aria-label="Colores de las manchas">
                {spots.map((c, i) => (
                  <span key={i} className={`ropa-spot${i === active ? ' on' : ''}`}>
                    <button type="button" aria-pressed={i === active} onClick={() => setSpot(i)}><span className="ropa-dot big" style={{ background: hexOf(c) }} />{nameOf(c)}</button>
                    {spots.length > 1 && <button type="button" aria-label={`Quitar mancha ${nameOf(c)}`} onClick={() => { setSpots(spots.filter((_, j) => j !== i)); setSpot(0) }}>✕</button>}
                  </span>
                ))}
                {spots.length < MAX_SPOTS && <button type="button" className="btn small" onClick={addSpot}>+ Agregar color</button>}
              </div>
            )}
            {spots.length > 1 && <p className="hint">Toca una mancha de arriba y elige aquí su color:</p>}
            <div className="ropa-chips" role="group" aria-label="Segundo color">
              {CLOTHES.map((c) => <Chip key={c.id} id={c.id} on={spots[active] === c.id} onClick={() => paintSpot(c.id)} />)}
              <label className="ropa-chip custom" title="Cualquier otro tono">
                <input type="color" value={hexOf(spots[active])} onChange={(e) => paintSpot(e.target.value)} />
                <span>Otro tono</span>
              </label>
            </div>
          </>
        )}
      </div>
    </>
  )
}

const pieceName = (k, have) => `${garmentName(k, have).toLowerCase()} ${colorText(have, k)}`

/** Muestra las ideas de una en una, con flechas y números para pasar de una a otra. */
function IdeasViewer({ groups, have, person, onUse }) {
  const [group, setGroup] = useState(0)
  const [index, setIndex] = useState(0)
  const { ideas } = groups[group]
  const { outfit, verdict, score, notes } = ideas[index]
  // En el computador, las flechas del teclado pasan de una sugerencia a otra
  useEffect(() => {
    const onKey = (e) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
      if (!step || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return
      e.preventDefault()
      setIndex((i) => Math.max(0, Math.min(ideas.length - 1, i + step)))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [ideas])
  return (
    <div className="ropa-viewer">
      {groups.length > 1 && (
        <div className="ropa-garments" role="group" aria-label="Ideas con">
          <strong>Ideas con:</strong>
          {groups.map((g, i) => (
            <button key={g.title} type="button" aria-pressed={i === group} className={`ropa-garment${i === group ? ' on' : ''}`} onClick={() => { setGroup(i); setIndex(0) }}>
              {g.dot && <span className="ropa-dot" style={g.dot} />}{g.title}
            </button>
          ))}
        </div>
      )}
      <div className="ropa-nav">
        <button type="button" className="btn" disabled={index === 0} onClick={() => setIndex(index - 1)} aria-label="Sugerencia anterior">←<span> Anterior</span></button>
        <strong aria-live="polite">Sugerencia {index + 1} de {ideas.length}</strong>
        <button type="button" className="btn" disabled={index === ideas.length - 1} onClick={() => setIndex(index + 1)} aria-label="Sugerencia siguiente"><span>Siguiente </span>→</button>
      </div>
      <div className="ropa-pages" role="group" aria-label="Ir a la sugerencia">
        {ideas.map((_, i) => (
          <button key={i} type="button" className={i === index ? 'on' : ''} aria-label={`Sugerencia ${i + 1}`} aria-current={i === index || undefined} onClick={() => setIndex(i)}>{i + 1}</button>
        ))}
      </div>
      <p className="hint ropa-keys">También puedes usar las flechas ← → del teclado.</p>
      <div className="ropa-view">
        <OutfitFigure
          {...person}
          colors={figureColors(outfit)}
          seconds={figureSeconds(outfit)}
          topType={outfit.topType}
          shirtOpen={outfit.shirtOpen}
          shirtSleeve={outfit.shirtSleeve}
          outerType={outfit.outerType}
        />
        <div className="ropa-view-info">
          <span className="ropa-idea-score">{VERDICTS[verdict].icon} {score} · {VERDICTS[verdict].text}</span>
          <span className="ropa-parts">
            {GARMENT_ORDER.filter((k) => outfit[k]).map((k) => {
              const mine = owns(have, outfit, k)
              return (
                <span key={k} className={`ropa-part${mine ? ' mine' : ''}`}>
                  <span className="ropa-dot big" style={dotStyle(outfit, k)} />
                  <span>{garmentName(k, outfit)} {colorText(outfit, k)}{k === 'top' && outfit.topType === 'ambas' ? (outfit.shirtOpen ? ' (abierta)' : ' (cerrada)') : ''}{mine ? ' ✓' : ''}</span>
                </span>
              )
            })}
          </span>
          {notes.filter((n) => n.kind === 'bad' || n.kind === 'warn').map((n) => <p key={n.text} className="hint">{n.kind === 'bad' ? '❌' : '⚠️'} {n.text}</p>)}
          <button type="button" className="btn ghost small" onClick={() => onUse(outfit)}>Usar en el muñeco principal</button>
        </div>
      </div>
    </div>
  )
}

/** Botones para elegir una opción de texto. */
function Choice({ label, options, value, onChange }) {
  return (
    <div className="seg wrap" role="group" aria-label={label}>
      {Object.entries(options).map(([id, name]) => (
        <button key={id} type="button" className={value === id ? 'on' : ''} aria-pressed={value === id} onClick={() => onChange(id)}>{name}</button>
      ))}
    </div>
  )
}
/** Botones con un color para elegir (piel, ojos, pelo o barba). */
function ColorChoice({ label, options, value, onChange }) {
  return (
    <div className="ropa-chips" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" className={`ropa-chip${value === o.id ? ' on' : ''}`} aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          <span className="ropa-dot big" style={{ background: o.hex }} />{o.name}
        </button>
      ))}
    </div>
  )
}

/** Paso 1: cuerpo, cara, pelo y barba del muñeco. */
function AvatarEditor({ profile, setProfile, onDone }) {
  return (
    <section className="panel ropa-avatar">
      <h2>Mi avatar</h2>
      <p className="hint">Arma el muñeco parecido a ti. Con tu piel, ojos, pelo y barba la página sabe qué colores te favorecen. Solo se guarda en este navegador.</p>

      <div className="ropa-avatar-grid">
        <div><h3>Tipo de cuerpo</h3><Choice label="Tipo de cuerpo" options={BODY_TYPES} value={profile.body} onChange={(body) => setProfile({ body })} /></div>
        <div><h3>Estatura</h3><Choice label="Estatura" options={HEIGHTS} value={profile.height} onChange={(height) => setProfile({ height })} /></div>
      </div>

      <h3>Tono de piel</h3>
      <ColorChoice label="Tono de piel" options={SKIN_TONES} value={profile.skin} onChange={(skin) => setProfile({ skin })} />
      <h3>Color de ojos</h3>
      <ColorChoice label="Color de ojos" options={EYE_COLORS} value={profile.eyes} onChange={(eyes) => setProfile({ eyes })} />

      <h3>Pelo</h3>
      <Choice label="Tipo de pelo" options={{ ...HAIR_STYLES, calvo: 'Calvo' }} value={profile.bald ? 'calvo' : profile.hairStyle} onChange={(id) => setProfile(id === 'calvo' ? { bald: true } : { bald: false, hairStyle: id })} />
      {!profile.bald && <ColorChoice label="Color de pelo" options={HAIR_COLORS} value={profile.hair} onChange={(hair) => setProfile({ hair, beardColor: profile.beardColor === profile.hair ? hair : profile.beardColor })} />}

      <h3>Barba</h3>
      <Choice label="Tipo de barba" options={BEARDS} value={profile.beard} onChange={(beard) => setProfile({ beard })} />
      {profile.beard !== 'ninguna' && <ColorChoice label="Color de barba" options={HAIR_COLORS} value={profile.beardColor} onChange={(beardColor) => setProfile({ beardColor })} />}

      <h3>Subtono <span className="hint">(opcional)</span></h3>
      <div className="seg wrap" role="group" aria-label="Subtono">
        {Object.entries(UNDERTONES).map(([id, u]) => (
          <button key={id} type="button" className={profile.undertone === id ? 'on' : ''} onClick={() => setProfile({ undertone: id })}>{u.name}</button>
        ))}
      </div>
      <p className="hint">{UNDERTONES[profile.undertone].text}</p>
      <details className="ropa-help">
        <summary>¿Cómo sé mi subtono?</summary>
        <ol className="steps">
          <li><strong>Mira las venas de tu muñeca</strong> con luz natural: si se ven verdes, eres cálido; si se ven azules o moradas, eres frío; si no sabes decir, eres neutro.</li>
          <li><strong>Prueba con joyas:</strong> si te queda mejor algo dorado, eres cálido; si te queda mejor algo plateado, eres frío.</li>
        </ol>
      </details>

      <div className="side-actions"><button type="button" className="btn" onClick={onDone}>Listo, elegir la ropa →</button></div>
    </section>
  )
}

export default function Ropa() {
  const [state, setState] = useState(load)
  const { profile, outfit, occasion, saved, have } = state
  const [step, setStep] = useState(state.avatarReady ? 'ropa' : 'avatar')
  const [sel, setSel] = useState('top')
  const [haveSel, setHaveSel] = useState('top')
  const topRef = useRef(null)
  const resultsRef = useRef(null)
  const [ideas, setIdeas] = useState(null)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* sin espacio */ }
  }, [state])

  const setOutfit = (patch) => setState((s) => ({ ...s, outfit: { ...s.outfit, ...patch } }))
  const setProfile = (patch) => { setState((s) => ({ ...s, profile: { ...s.profile, ...patch } })); setIdeas(null) }
  const setOccasion = (o) => { setState((s) => ({ ...s, occasion: o })); setIdeas(null) }

  const rating = useMemo(() => rateOutfit(outfit, profile, occasion), [outfit, profile, occasion])
  const style = useMemo(() => bestShirtStyle(outfit, profile, occasion), [outfit, profile, occasion])
  const palette = useMemo(() => personalPalette(profile), [profile])
  const face = faceColors(profile)
  const person = { skin: face.skin, hair: face.hair, bald: profile.bald, beard: profile.beard, beardColor: face.beard, eyes: face.eyes, hairStyle: profile.hairStyle, body: profile.body, height: profile.height }
  const v = VERDICTS[rating.verdict]

  // Al pasar a la ropa, la próxima visita ya abre en ese paso
  const goClothes = () => {
    setStep('ropa')
    setState((s) => ({ ...s, avatarReady: true }))
    topRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const setColor = (k, id) => {
    const patch = { [k]: id }
    // Si cambian los zapatos de cuero y hay cinturón, se sugiere el mismo tono.
    if (k === 'shoes' && outfit.belt) patch.belt = beltFor(id)
    setOutfit(patch)
  }
  const setHave = (patch) => { setState((s) => ({ ...s, have: { ...s.have, ...patch } })); setIdeas(null) }
  const haveKeys = GARMENT_ORDER.filter((k) => have[k])
  const findIdeas = () => setIdeas(suggestFromHave(have, profile, occasion))
  const ideaGroups = ideas && [
    ...(ideas.fits || !ideas.each.length ? [{ title: 'Todo', ideas: ideas.together }] : []),
    ...ideas.each.map(({ key, ideas: list }) => ({ title: garmentName(key, have), dot: dotStyle(have, key), ideas: list })),
  ]
  // Al pedir ideas, bajar hasta ellas
  useEffect(() => { if (ideas) resultsRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [ideas])
  const tryOn = (o) => {
    setOutfit(o)
    topRef.current?.scrollIntoView({ behavior: 'smooth' })
  }
  const surprise = () => {
    const keys = ['top', 'bottom', 'outer']
    const k = keys[Math.floor(Math.random() * keys.length)]
    const opts = OPTIONS[k]
    const base = occasion === 'formal' || occasion === 'trabajo' ? { ...outfit, ...changeTopType(outfit, 'camisa', true), two: withoutTwo(outfit, k) } : { ...outfit, two: withoutTwo(outfit, k) }
    const list = suggest({ [k]: opts[Math.floor(Math.random() * opts.length)] }, profile, occasion, base)
    if (list.length) setOutfit(list[Math.floor(Math.random() * list.length)].outfit)
  }
  const saveOutfit = () => {
    const name = prompt('Nombre para este outfit:', `${OCCASIONS[occasion].name} ${saved.length + 1}`)
    if (name === null) return
    setState((s) => ({ ...s, saved: [{ id: Date.now().toString(36), name: name.trim() || 'Outfit', outfit: s.outfit, occasion: s.occasion }, ...s.saved].slice(0, 60) }))
  }

  return (
    <div className="page ropa">
      <h1>Combina tu ropa</h1>
      <p className="hint">Primero arma tu avatar y luego toca una prenda del muñeco para elegir su color. La página te dice si combina, por qué, y qué colores te favorecen a ti.</p>

      <div className="ropa-layout" ref={topRef}>
        <section className="panel ropa-figure">
          <OutfitFigure
            {...person}
            colors={figureColors(outfit)}
            seconds={figureSeconds(outfit)}
            topType={outfit.topType}
            shirtOpen={outfit.shirtOpen}
            shirtSleeve={outfit.shirtSleeve}
            outerType={outfit.outerType}
            selected={step === 'ropa' ? sel : null}
            onSelect={(k) => { setSel(k); setStep('ropa') }}
          />
          {step === 'avatar' && <div className="ropa-face"><OutfitFigure {...person} view="cara" colors={figureColors(outfit)} seconds={figureSeconds(outfit)} topType={outfit.topType} shirtOpen={outfit.shirtOpen} shirtSleeve={outfit.shirtSleeve} outerType={outfit.outerType} /></div>}
          <div className={`ropa-verdict ${rating.verdict}`}>
            <span className="ropa-verdict-icon">{v.icon}</span>
            <div>
              <strong>{v.text}</strong>
              <div className="ropa-meter" aria-label={`${rating.score} de 100`}><span style={{ width: `${rating.score}%` }} /></div>
            </div>
            <span className="ropa-score">{rating.score}</span>
          </div>
          {style && (
            <div className="ropa-style">
              <span>👔 <strong>Mejor {style.open ? 'abierta' : 'cerrada'}:</strong> {style.why}</span>
              {style.open !== outfit.shirtOpen && <button type="button" className="btn small" onClick={() => setOutfit({ shirtOpen: style.open })}>Llevarla {style.open ? 'abierta' : 'cerrada'}</button>}
            </div>
          )}
          <div className="side-actions">
            <button type="button" className="btn" onClick={saveOutfit}>💾 Guardar outfit</button>
            <button type="button" className="btn ghost" onClick={surprise}>🎲 Sorpréndeme</button>
          </div>
        </section>

        <div className="ropa-side">
          <div className="ropa-steps" role="group" aria-label="Pasos">
            <button type="button" className={step === 'avatar' ? 'on' : ''} aria-pressed={step === 'avatar'} onClick={() => setStep('avatar')}>1. Mi avatar</button>
            <button type="button" className={step === 'ropa' ? 'on' : ''} aria-pressed={step === 'ropa'} onClick={goClothes}>2. Mi ropa</button>
          </div>
          {step === 'avatar' ? <AvatarEditor profile={profile} setProfile={setProfile} onDone={goClothes} /> : (
          <>
          <section className="panel">
            <h2>Ocasión</h2>
            <div className="seg wrap" role="group" aria-label="Ocasión">
              {Object.entries(OCCASIONS).map(([id, o]) => (
                <button key={id} type="button" className={occasion === id ? 'on' : ''} onClick={() => setOccasion(id)}>{o.name}</button>
              ))}
            </div>
            <p className="hint">{OCCASIONS[occasion].text}</p>
          </section>

          <section className="panel">
            <h2>Prendas</h2>
            <GarmentEditor
              outfit={outfit}
              sel={sel}
              onSelect={setSel}
              onColor={setColor}
              onPatch={setOutfit}
              canRemove={(k) => GARMENTS[k].optional}
              onAdd={(k) => setColor(k, k === 'belt' ? beltFor(outfit.shoes) : OPTIONS[k][0])}
              emptyText="no la llevas"
            />
          </section>

          <section className="panel">
            <h2>¿Por qué?</h2>
            <ul className="ropa-notes">
              {rating.notes.map((n) => (
                <li key={n.text} className={n.kind}>
                  <span aria-hidden="true">{n.kind === 'ok' ? '✅' : n.kind === 'warn' ? '⚠️' : n.kind === 'bad' ? '❌' : '💡'}</span>
                  {n.text}
                </li>
              ))}
            </ul>
          </section>
          </>
          )}
        </div>
      </div>

      <section className="panel">
        <h2>Tengo esto, ¿qué me pongo?</h2>
        <p className="hint">Toca en el muñeco cada prenda que tienes y elige su color: una o varias. Lo que no marques queda transparente y te propongo con qué completarlo.</p>
        <div className="ropa-layout">
          <div className="ropa-have-figure">
            <OutfitFigure
              {...person}
              colors={figureColors(have)}
              seconds={figureSeconds(have)}
              topType={have.topType}
              shirtSleeve={have.shirtSleeve}
              outerType={have.outerType}
              ghostEmpty
              selected={haveSel}
              onSelect={setHaveSel}
            />
          </div>
          <div className="ropa-side">
            <GarmentEditor
              outfit={have}
              sel={haveSel}
              onSelect={setHaveSel}
              onColor={(k, id) => setHave({ [k]: id })}
              onPatch={setHave}
              canRemove={() => true}
              emptyText="sin marcar"
            />
            <h3>Ocasión</h3>
            <div className="seg wrap" role="group" aria-label="Ocasión">
              {Object.entries(OCCASIONS).map(([id, o]) => (
                <button key={id} type="button" className={occasion === id ? 'on' : ''} onClick={() => setOccasion(id)}>{o.name}</button>
              ))}
            </div>
            <p><strong>Tengo:</strong> {haveKeys.length ? haveKeys.map((k) => pieceName(k, have)).join(' · ') : 'todavía nada marcado'}</p>
            <div className="side-actions">
              <button type="button" className="btn" disabled={!haveKeys.length} onClick={findIdeas}>Ver ideas</button>
              {haveKeys.length > 0 && <button type="button" className="btn ghost" onClick={() => setHave(EMPTY_HAVE)}>Empezar de nuevo</button>}
            </div>
          </div>
        </div>
        {ideas && (
          <div className="ropa-results" ref={resultsRef}>
            {ideas.each.length > 0 && (
              <div className={`ropa-verdict ${ideas.fits ? 'bien' : 'mal'}`}>
                <span className="ropa-verdict-icon">{ideas.fits ? '✅' : '❌'}</span>
                <div>
                  <strong>{ideas.fits ? 'Lo que tienes combina entre sí' : 'Lo que tienes no combina bien entre sí'}</strong>
                  {!ideas.fits && ideas.problems.map((p) => <p key={p.text} className="hint">{p.text}</p>)}
                </div>
              </div>
            )}
            <p className="hint">{ideas.each.length > 0 && !ideas.fits ? 'Elige una de tus prendas para ver qué va con ella y busca en tu armario algo de ese color o parecido. ' : ''}Con ✓ sale lo que ya tienes.</p>
            <IdeasViewer groups={ideaGroups} have={have} person={person} onUse={tryOn} />
          </div>
        )}
      </section>

        <section className="panel">
          <h2>Mis colores</h2>
          <p className="hint">
            Tu contraste personal es <strong>{palette.contrast}</strong>
            {palette.contrast === 'alto' ? ': te quedan muy bien las combinaciones claro con oscuro.' : palette.contrast === 'medio' ? ': te quedan bien contrastes moderados.' : ': te favorecen tonos cercanos entre sí, sin contrastes tan fuertes.'}
          </p>
          <div className="ropa-two">
          <div>
          <h3>Te favorecen cerca de la cara</h3>
          {palette.best.length ? (
            <ul className="ropa-palette">
              {palette.best.map((c) => (
                <li key={c.id}><span className="ropa-dot big" style={{ background: c.hex }} /><span><strong>{c.name}</strong>{c.why[0] ? `: ${c.why[0]}` : ''}</span></li>
              ))}
            </ul>
          ) : <p className="hint">Completa tu perfil para ver tus mejores colores.</p>}
          </div>
          <div>
          <h3>Mejor lejos de la cara</h3>
          {palette.avoid.length ? (
            <ul className="ropa-palette">
              {palette.avoid.map((c) => (
                <li key={c.id}><span className="ropa-dot big" style={{ background: c.hex }} /><span><strong>{c.name}</strong>{c.why[0] ? `: ${c.why[0]}` : ''}</span></li>
              ))}
            </ul>
          ) : <p className="hint">Ninguno en especial: casi todo te queda bien.</p>}
          </div>
          </div>
          <p className="hint">Los colores que no te favorecen igual los puedes usar en el pantalón o los zapatos.</p>
        </section>

      <section className="panel">
        <h2>Mis outfits guardados</h2>
        {saved.length === 0 ? <p className="hint">Cuando guardes un outfit, aparecerá aquí.</p> : (
          <div className="ropa-ideas">
            {saved.map((s) => {
              const r = rateOutfit(s.outfit, profile, s.occasion)
              return (
                <div key={s.id} className="ropa-idea saved">
                  <Swatches outfit={s.outfit} />
                  <span className="ropa-idea-text"><strong>{s.name}</strong> · {OCCASIONS[s.occasion]?.name}</span>
                  <span className="ropa-idea-score">{VERDICTS[r.verdict].icon} {r.score}</span>
                  <button type="button" className="btn small" onClick={() => setState((st) => ({ ...st, outfit: { ...DEFAULT_OUTFIT, ...s.outfit }, occasion: s.occasion }))}>Ponérmelo</button>
                  <button type="button" className="btn ghost small" onClick={() => confirm(`¿Borrar “${s.name}”?`) && setState((st) => ({ ...st, saved: st.saved.filter((x) => x.id !== s.id) }))}>Borrar</button>
                </div>
              )
            })}
          </div>
        )}
      </section>
      <p className="hint">Colores de la lista: {CLOTHES.length}. Son recomendaciones generales de color: al final, lo más importante es que te sientas cómodo.</p>
    </div>
  )
}
