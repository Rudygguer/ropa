import { useEffect, useMemo, useRef, useState } from 'react'
import OutfitFigure from './components/OutfitFigure.jsx'
import {
  CLOTHES, GARMENTS, GARMENT_ORDER, OPTIONS, OCCASIONS, SKIN_TONES, HAIR_COLORS, UNDERTONES, BEARDS, VERDICTS,
  DEFAULT_PROFILE, DEFAULT_OUTFIT, EMPTY_HAVE, OUTER_TYPES, PATTERNS, secondOf, colorInfo, faceColors, rateOutfit, suggest, suggestFromHave, garmentsFor, changeTopType, migrateOutfit, bestShirtStyle, owns, personalPalette, beltFor,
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
        have: { ...EMPTY_HAVE, ...migrateOutfit(raw.have) },
      }
    }
  } catch { /* datos dañados: empezar de cero */ }
  return { profile: DEFAULT_PROFILE, outfit: DEFAULT_OUTFIT, occasion: 'casual', saved: [], have: EMPTY_HAVE }
}

const hexOf = (id) => colorInfo(id).hex
const nameOf = (id) => colorInfo(id).name
const garmentName = (k, outfit) => {
  if (k === 'top') return outfit.topType === 'camiseta' ? 'Camiseta' : outfit.shirtSleeve === 'corta' ? 'Camisa manga corta' : 'Camisa'
  if (k === 'outer') return outfit.outer ? OUTER_TYPES[outfit.outerType] || 'Chaqueta' : 'Chaqueta o buso'
  return GARMENTS[k].name
}

/** Color de una prenda en palabras: "negro", "negro con manchas en blanco" o "negro y blanco". */
const colorText = (o, k) => {
  const two = secondOf(o, k)
  if (!two) return nameOf(o[k])
  return two.pattern === 'manchas' ? `${nameOf(o[k])} con manchas en ${nameOf(two.color)}` : `${nameOf(o[k])} y ${nameOf(two.color)}`
}
/** Fondo del puntico de color; partido en dos si la prenda tiene dos colores. */
const dotStyle = (o, k) => {
  const two = secondOf(o, k)
  return { background: two ? `linear-gradient(135deg, ${hexOf(o[k])} 50%, ${hexOf(two.color)} 50%)` : hexOf(o[k]) }
}
/** Segundos colores para el muñeco. */
const figureSeconds = (o) => Object.fromEntries(GARMENT_ORDER.map((k) => [k, secondOf(o, k)]).filter(([, t]) => t).map(([k, t]) => [k, { hex: hexOf(t.color), pattern: t.pattern }]))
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
            <strong>{two.pattern === 'manchas' ? 'Color de las manchas' : 'Segundo color'}</strong>
            <div className="ropa-chips" role="group" aria-label="Segundo color">
              {CLOTHES.map((c) => <Chip key={c.id} id={c.id} on={two.color === c.id} onClick={() => setTwo({ color: c.id })} />)}
              <label className="ropa-chip custom" title="Cualquier otro tono">
                <input type="color" value={hexOf(two.color)} onChange={(e) => setTwo({ color: e.target.value })} />
                <span>Otro tono</span>
              </label>
            </div>
          </>
        )}
      </div>
    </>
  )
}

/** Lista de outfits propuestos; marca con ✓ lo que la persona ya tiene. */
function Ideas({ ideas, have, onTry }) {
  return (
    <div className="ropa-ideas">
      {ideas.map((r, i) => (
        <button key={i} type="button" className="ropa-idea" onClick={() => onTry(r.outfit)}>
          <span className="ropa-parts">
            {GARMENT_ORDER.filter((k) => r.outfit[k]).map((k) => (
              <span key={k} className={`ropa-part${owns(have, r.outfit, k) ? ' mine' : ''}`}>
                <span className="ropa-dot big" style={dotStyle(r.outfit, k)} />
                {garmentName(k, r.outfit)} {colorText(r.outfit, k)}{k === 'top' && r.outfit.topType === 'ambas' ? (r.outfit.shirtOpen ? ' (abierta)' : ' (cerrada)') : ''}{owns(have, r.outfit, k) ? ' ✓' : ''}
              </span>
            ))}
          </span>
          <span className="ropa-idea-score">{VERDICTS[r.verdict].icon} {r.score}</span>
          <span className="ropa-idea-go">Probar →</span>
        </button>
      ))}
    </div>
  )
}

const yours = (k) => (k === 'shoes' ? 'tus' : 'tu')
const pieceName = (k, have) => `${garmentName(k, have).toLowerCase()} ${colorText(have, k)}`

/** Un grupo de ideas por cada prenda que la persona tiene. */
function EachIdeas({ each, have, onTry }) {
  return each.map(({ key, ideas }) => (
    <div key={key}>
      <h3>Con {yours(key)} {pieceName(key, have)}</h3>
      <Ideas ideas={ideas} have={have} onTry={onTry} />
    </div>
  ))
}

export default function Ropa() {
  const [state, setState] = useState(load)
  const { profile, outfit, occasion, saved, have } = state
  const [sel, setSel] = useState('top')
  const [haveSel, setHaveSel] = useState('top')
  const topRef = useRef(null)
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
  const v = VERDICTS[rating.verdict]

  const setColor = (k, id) => {
    const patch = { [k]: id }
    // Si cambian los zapatos de cuero y hay cinturón, se sugiere el mismo tono.
    if (k === 'shoes' && outfit.belt) patch.belt = beltFor(id)
    setOutfit(patch)
  }
  const setHave = (patch) => { setState((s) => ({ ...s, have: { ...s.have, ...patch } })); setIdeas(null) }
  const haveKeys = GARMENT_ORDER.filter((k) => have[k])
  const findIdeas = () => setIdeas(suggestFromHave(have, profile, occasion))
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
      <p className="hint">Toca una prenda del muñeco y elige su color. La página te dice si combina, por qué, y qué colores te favorecen a ti.</p>

      <div className="ropa-layout" ref={topRef}>
        <section className="panel ropa-figure">
          <OutfitFigure
            skin={face.skin}
            hair={face.hair}
            bald={profile.bald}
            beard={profile.beard}
            beardColor={face.beard}
            colors={Object.fromEntries(GARMENT_ORDER.map((k) => [k, outfit[k] ? hexOf(outfit[k]) : null]))}
            seconds={figureSeconds(outfit)}
            topType={outfit.topType}
            shirtOpen={outfit.shirtOpen}
            shirtSleeve={outfit.shirtSleeve}
            outerType={outfit.outerType}
            selected={sel}
            onSelect={setSel}
          />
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
        </div>
      </div>

      <section className="panel">
        <h2>Tengo esto, ¿qué me pongo?</h2>
        <p className="hint">Toca en el muñeco cada prenda que tienes y elige su color: una o varias. Lo que no marques queda transparente y te propongo con qué completarlo.</p>
        <div className="ropa-layout">
          <div className="ropa-have-figure">
            <OutfitFigure
              skin={face.skin}
              hair={face.hair}
              bald={profile.bald}
              beard={profile.beard}
              beardColor={face.beard}
              colors={Object.fromEntries(GARMENT_ORDER.map((k) => [k, have[k] ? hexOf(have[k]) : null]))}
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
          <div className="ropa-results" aria-live="polite">
            {ideas.each.length > 0 && (
              <div className={`ropa-verdict ${ideas.fits ? 'bien' : 'mal'}`}>
                <span className="ropa-verdict-icon">{ideas.fits ? '✅' : '❌'}</span>
                <div>
                  <strong>{ideas.fits ? 'Lo que tienes combina entre sí' : 'Lo que tienes no combina bien entre sí'}</strong>
                  {ideas.problems.map((p) => <p key={p.text} className="hint">{p.text}</p>)}
                </div>
              </div>
            )}
            {ideas.fits || !ideas.each.length ? (
              <>
                <h3>{ideas.each.length ? 'Con todo lo que tienes' : `Con ${yours(haveKeys[0])} ${pieceName(haveKeys[0], have)}`}</h3>
                <Ideas ideas={ideas.together} have={have} onTry={tryOn} />
                {ideas.each.length > 0 && (
                  <details className="ropa-help">
                    <summary>Ver ideas para cada prenda por separado</summary>
                    <EachIdeas each={ideas.each} have={have} onTry={tryOn} />
                  </details>
                )}
              </>
            ) : (
              <>
                <p className="hint">Mira qué va con cada prenda y busca en tu armario algo de ese color o parecido. Con ✓ sale lo que ya tienes.</p>
                <EachIdeas each={ideas.each} have={have} onTry={tryOn} />
              </>
            )}
          </div>
        )}
      </section>

      <div className="ropa-two">
        <section className="panel">
          <h2>Mi perfil</h2>
          <p className="hint">Con esto la página sabe qué colores te favorecen cerca de la cara. Solo se guarda en este navegador.</p>

          <h3>Tono de piel</h3>
          <div className="ropa-chips">
            {SKIN_TONES.map((t) => (
              <button key={t.id} type="button" className={`ropa-chip${profile.skin === t.id ? ' on' : ''}`} onClick={() => setProfile({ skin: t.id })} aria-pressed={profile.skin === t.id}>
                <span className="ropa-dot big" style={{ background: t.hex }} />{t.name}
              </button>
            ))}
          </div>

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

          <h3>Pelo</h3>
          <label className="switch"><input type="checkbox" checked={profile.bald} onChange={(e) => setProfile({ bald: e.target.checked })} /><span>Soy calvo</span></label>
          {!profile.bald && (
            <div className="ropa-chips">
              {HAIR_COLORS.map((hc) => (
                <button key={hc.id} type="button" className={`ropa-chip${profile.hair === hc.id ? ' on' : ''}`} onClick={() => setProfile({ hair: hc.id, beardColor: profile.beardColor === profile.hair ? hc.id : profile.beardColor })} aria-pressed={profile.hair === hc.id}>
                  <span className="ropa-dot big" style={{ background: hc.hex }} />{hc.name}
                </button>
              ))}
            </div>
          )}

          <h3>Barba</h3>
          <div className="seg wrap" role="group" aria-label="Barba">
            {Object.entries(BEARDS).map(([id, name]) => (
              <button key={id} type="button" className={profile.beard === id ? 'on' : ''} onClick={() => setProfile({ beard: id })}>{name}</button>
            ))}
          </div>
          {profile.beard !== 'ninguna' && (
            <>
              <p className="hint">Color de la barba:</p>
              <div className="ropa-chips">
                {HAIR_COLORS.map((hc) => (
                  <button key={hc.id} type="button" className={`ropa-chip${profile.beardColor === hc.id ? ' on' : ''}`} onClick={() => setProfile({ beardColor: hc.id })} aria-pressed={profile.beardColor === hc.id}>
                    <span className="ropa-dot big" style={{ background: hc.hex }} />{hc.name}
                  </button>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="panel">
          <h2>Mis colores</h2>
          <p className="hint">
            Tu contraste personal es <strong>{palette.contrast}</strong>
            {palette.contrast === 'alto' ? ': te quedan muy bien las combinaciones claro con oscuro.' : palette.contrast === 'medio' ? ': te quedan bien contrastes moderados.' : ': te favorecen tonos cercanos entre sí, sin contrastes tan fuertes.'}
          </p>
          <h3>Te favorecen cerca de la cara</h3>
          {palette.best.length ? (
            <ul className="ropa-palette">
              {palette.best.map((c) => (
                <li key={c.id}><span className="ropa-dot big" style={{ background: c.hex }} /><span><strong>{c.name}</strong>{c.why[0] ? `: ${c.why[0]}` : ''}</span></li>
              ))}
            </ul>
          ) : <p className="hint">Completa tu perfil para ver tus mejores colores.</p>}
          <h3>Mejor lejos de la cara</h3>
          {palette.avoid.length ? (
            <ul className="ropa-palette">
              {palette.avoid.map((c) => (
                <li key={c.id}><span className="ropa-dot big" style={{ background: c.hex }} /><span><strong>{c.name}</strong>{c.why[0] ? `: ${c.why[0]}` : ''}</span></li>
              ))}
            </ul>
          ) : <p className="hint">Ninguno en especial: casi todo te queda bien.</p>}
          <p className="hint">Los colores que no te favorecen igual los puedes usar en el pantalón o los zapatos.</p>
        </section>
      </div>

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
