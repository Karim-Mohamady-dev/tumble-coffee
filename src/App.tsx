import { useEffect, useMemo, useState } from 'react'
import { Coffee, MagnifyingGlass, ShoppingBag, X, Plus, Minus, Trash, Check, Timer, ArrowRight, Package, Truck, Leaf, Flame, Globe, Drop } from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'

type Roast = 'light' | 'medium' | 'dark'
type Grind = 'whole' | 'espresso' | 'filter' | 'french'
type Freq = 'weekly' | 'biweekly' | 'monthly'
type CartItem = { id: string; grind: string; qty: number; sub?: boolean }

type Product = { id: string; nameKey: string; descKey: string; kind: 'single' | 'blend'; price: number }

const PRODUCTS: Product[] = [
  { id: 'ethiopia', nameKey: 'prodEthiopia', descKey: 'prodEthiopiaDesc', kind: 'single', price: 19 },
  { id: 'colombia', nameKey: 'prodColombia', descKey: 'prodColombiaDesc', kind: 'single', price: 16 },
  { id: 'brazil', nameKey: 'prodBrazil', descKey: 'prodBrazilDesc', kind: 'single', price: 15 },
  { id: 'kenya', nameKey: 'prodKenya', descKey: 'prodKenyaDesc', kind: 'single', price: 24 },
  { id: 'house', nameKey: 'prodHouse', descKey: 'prodHouseDesc', kind: 'blend', price: 17 },
  { id: 'decaf', nameKey: 'prodDecaf', descKey: 'prodDecafDesc', kind: 'blend', price: 16 },
]

const GRINDS: Grind[] = ['whole', 'espresso', 'filter', 'french']
const GRIND_KEYS: Record<Grind, string> = { whole: 'grindWhole', espresso: 'grindEspresso', filter: 'grindFilter', french: 'grindFrench' }

const ROASTS: Record<Roast, { bag: string; bagDark: string; bean: string; cup: string; notes: string[]; descKey: string; labelKey: string }> = {
  light: { bag: '#d9a05b', bagDark: '#b07f3e', bean: '#c98d4b', cup: '#e8c98f', notes: ['noteCitrus', 'noteFloral'], descKey: 'roastLightDesc', labelKey: 'roastLight' },
  medium: { bag: '#8b5a2b', bagDark: '#6b421e', bean: '#7c4a21', cup: '#a9713a', notes: ['noteCaramel', 'noteCocoa'], descKey: 'roastMediumDesc', labelKey: 'roastMedium' },
  dark: { bag: '#3b2416', bagDark: '#241408', bean: '#2e1a0e', cup: '#5a3a22', notes: ['noteSmoky', 'noteDarkChoc'], descKey: 'roastDarkDesc', labelKey: 'roastDark' },
}

const SUB_BASE = 17
const SUB_DISCOUNT: Record<Freq, number> = { weekly: 0.05, biweekly: 0.1, monthly: 0.15 }
const FREQ_KEYS: Record<Freq, string> = { weekly: 'freqWeekly', biweekly: 'freqBiweekly', monthly: 'freqMonthly' }

const STEPS = [1, 2, 3, 4, 5, 6]

function loadCart(): CartItem[] {
  try { const raw = localStorage.getItem('tumble-cart'); return raw ? JSON.parse(raw) as CartItem[] : [] } catch { return [] }
}

function CoffeeVisual({ roast, className }: { roast: Roast; className?: string }) {
  const r = ROASTS[roast]
  return (
    <svg viewBox="0 0 320 260" className={className} aria-hidden="true">
      {/* scattered beans */}
      <g fill={r.bean}>
        <ellipse cx="38" cy="216" rx="13" ry="9" transform="rotate(-24 38 216)" />
        <ellipse cx="66" cy="232" rx="13" ry="9" transform="rotate(18 66 232)" />
        <ellipse cx="282" cy="222" rx="13" ry="9" transform="rotate(30 282 222)" />
        <ellipse cx="258" cy="238" rx="13" ry="9" transform="rotate(-14 258 238)" />
      </g>
      <g stroke="#faf5ec" strokeWidth="2" fill="none">
        <path d="M32 208 Q38 216 44 224" />
        <path d="M60 226 Q66 232 72 238" />
        <path d="M276 214 Q282 222 288 230" />
        <path d="M252 232 Q258 238 264 244" />
      </g>
      {/* coffee bag */}
      <g className="float-slow">
        <rect x="78" y="46" width="120" height="26" rx="6" fill={r.bagDark} />
        <path d="M78 46 L198 46 L190 78 L86 78 Z" fill={r.bag} />
        <rect x="86" y="78" width="104" height="118" rx="10" fill={r.bag} />
        <rect x="86" y="78" width="104" height="118" rx="10" fill="none" stroke={r.bagDark} strokeWidth="2" />
        <circle cx="138" cy="128" r="26" fill="#faf5ec" />
        <ellipse cx="138" cy="128" rx="13" ry="18" fill={r.bean} />
        <path d="M138 111 Q130 128 138 145" fill="none" stroke="#faf5ec" strokeWidth="3" strokeLinecap="round" />
        <text x="138" y="180" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontWeight="700" fontSize="17" fill="#faf5ec" letterSpacing="3">TUMBLE</text>
      </g>
      {/* cup with steam */}
      <g>
        <path d="M222 168 Q222 158 232 158 Q242 158 242 168" fill="none" stroke="#b09a80" strokeWidth="3" strokeLinecap="round" className="steam" />
        <path d="M234 164 Q234 154 244 154 Q254 154 254 164" fill="none" stroke="#b09a80" strokeWidth="3" strokeLinecap="round" className="steam steam-2" />
        <path d="M246 168 Q246 158 256 158 Q266 158 266 168" fill="none" stroke="#b09a80" strokeWidth="3" strokeLinecap="round" className="steam steam-3" />
        <path d="M212 172 L288 172 L282 224 Q281 236 268 236 L232 236 Q219 236 218 224 Z" fill="#fffdf8" stroke="#d8cbb2" strokeWidth="2" />
        <path d="M288 182 Q306 182 304 200 Q302 214 286 212" fill="none" stroke="#d8cbb2" strokeWidth="4" />
        <ellipse cx="250" cy="182" rx="32" ry="7" fill={r.cup} />
        <ellipse cx="250" cy="240" rx="34" ry="6" fill="#e9dfc9" />
        <text x="250" y="214" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontWeight="700" fontSize="15" fill={r.bagDark}>TUMBLE</text>
      </g>
    </svg>
  )
}

function BeanArt({ roast, className }: { roast: Roast; className?: string }) {
  const r = ROASTS[roast]
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <ellipse cx="50" cy="50" rx="34" ry="42" fill={r.bean} />
      <path d="M50 10 Q36 50 50 90" fill="none" stroke="#faf5ec" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [roast, setRoast] = useState<Roast>('medium')
  const [cart, setCart] = useState<CartItem[]>(loadCart)
  const [cartOpen, setCartOpen] = useState(false)
  const [step, setStep] = useState<'cart' | 'checkout' | 'done'>('cart')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'single' | 'blend'>('all')
  const [grinds, setGrinds] = useState<Record<string, Grind>>({})
  const [addedId, setAddedId] = useState('')
  const [badgeKey, setBadgeKey] = useState(0)
  const [activeStep, setActiveStep] = useState(1)
  const [freq, setFreq] = useState<Freq>('biweekly')
  const [bags, setBags] = useState(2)
  const [form, setForm] = useState({ name: '', email: '', address: '', city: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [orderNo, setOrderNo] = useState('')

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try { localStorage.setItem('tumble-lang', lang) } catch { /* ignore */ }
  }, [lang])
  useEffect(() => { try { localStorage.setItem('tumble-cart', JSON.stringify(cart)) } catch { /* ignore */ } }, [cart])

  const cartCount = cart.reduce((n, i) => n + i.qty, 0)
  const subDiscount = SUB_DISCOUNT[freq]
  const subUnit = SUB_BASE * (1 - subDiscount)
  const subTotal = bags * subUnit

  const itemPrice = (i: CartItem) => i.sub ? subUnit * i.qty : (PRODUCTS.find(p => p.id === i.id)?.price ?? 0)
  const subtotal = cart.reduce((n, i) => n + itemPrice(i) * (i.sub ? 1 : i.qty), 0)
  const shipping = subtotal === 0 ? 0 : subtotal >= 40 ? 0 : 6
  const total = subtotal + shipping

  const visible = useMemo(() => PRODUCTS.filter(p => {
    if (filter !== 'all' && p.kind !== filter) return false
    if (!search.trim()) return true
    const q = search.trim().toLowerCase()
    return (t(p.nameKey) + ' ' + t(p.descKey)).toLowerCase().includes(q)
  }), [filter, search, t])

  const addToCart = (id: string, grind: string, qty = 1, sub = false) => {
    setCart(prev => {
      const ex = prev.find(i => i.id === id && i.grind === grind && !!i.sub === sub)
      if (ex) return prev.map(i => i === ex ? { ...i, qty: i.qty + qty } : i)
      return [...prev, { id, grind, qty, sub }]
    })
    setAddedId(id + grind)
    setBadgeKey(k => k + 1)
    window.setTimeout(() => setAddedId(''), 1400)
  }

  const addBean = (p: Product) => addToCart(p.id, grinds[p.id] ?? 'whole')
  const addSub = () => addToCart('subscription', freq, bags, true)

  const setQty = (idx: number, qty: number) => setCart(prev => qty <= 0 ? prev.filter((_, j) => j !== idx) : prev.map((i, j) => j === idx ? { ...i, qty } : i))
  const removeItem = (idx: number) => setCart(prev => prev.filter((_, j) => j !== idx))

  const placeOrder = () => {
    const errs: Record<string, string> = {}
    if (!form.name.trim()) errs.name = 'errName'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = 'errEmail'
    if (!form.address.trim()) errs.address = 'errAddress'
    if (!form.city.trim()) errs.city = 'errCity'
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    setOrderNo('TMB-' + Math.floor(100000 + Math.random() * 900000))
    setStep('done')
    setCart([])
  }

  const money = (n: number) => '$' + n.toFixed(2).replace(/\.00$/, '')
  const roastInfo = ROASTS[roast]

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#e5d9c3] bg-[#faf5ec]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <a href="#top" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3b2416] text-[#f5e6c8]"><Coffee size={22} weight="fill" /></span>
            <span className="leading-none">
              <span className="block font-display text-xl font-bold tracking-[0.18em]">{t('brand')}</span>
              <span className="block text-[11px] uppercase tracking-widest text-[#8a7a63]">{t('brandTag')}</span>
            </span>
          </a>
          <nav className="ms-4 hidden items-center gap-5 text-sm font-semibold text-[#6b5a44] md:flex">
            <a href="#roast" className="hover:text-[#3b2416]">{t('roastTitle')}</a>
            <a href="#shop" className="hover:text-[#3b2416]">{t('shopTitle')}</a>
            <a href="#guide" className="hover:text-[#3b2416]">{t('guideTitle')}</a>
            <a href="#subscribe" className="hover:text-[#3b2416]">{t('subTitle')}</a>
          </nav>
          <div className="ms-auto flex items-center gap-2">
            <button onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} className="rounded-full border border-[#d8cbb2] px-3 py-1.5 text-sm font-bold hover:bg-[#f1e7d3]">
              {lang === 'en' ? 'عربي' : 'EN'}
            </button>
            <button onClick={() => { setStep('cart'); setCartOpen(true) }} className="relative flex items-center gap-2 rounded-full bg-[#3b2416] px-4 py-2 text-sm font-bold text-[#faf5ec] hover:bg-[#5a3a22]" aria-label={t('cart')}>
              <ShoppingBag size={18} weight="fill" />
              <span className="hidden sm:inline">{t('cart')}</span>
              {cartCount > 0 && (
                <span key={badgeKey} className="badge-pop absolute -top-2 -end-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#d97706] text-xs font-extrabold text-white">{cartCount}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="roast-transition mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 md:grid-cols-2 md:py-16">
        <div className="fade-up">
          <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#b45309]"><Flame size={16} weight="fill" /> {t('heroEyebrow')}</p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-tight sm:text-5xl">{t('heroTitle')}</h1>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-[#6b5a44]">{t('heroSub')}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#shop" className="rounded-full bg-[#3b2416] px-6 py-3 font-bold text-[#faf5ec] hover:bg-[#5a3a22]">{t('heroCtaShop')}</a>
            <a href="#guide" className="rounded-full border-2 border-[#3b2416] px-6 py-3 font-bold text-[#3b2416] hover:bg-[#f1e7d3]">{t('heroCtaGuide')}</a>
          </div>
          <div className="mt-8 flex flex-wrap gap-4 text-sm font-semibold text-[#6b5a44]">
            <span className="flex items-center gap-1.5"><Package size={17} /> 12 kg batches</span>
            <span className="flex items-center gap-1.5"><Truck size={17} /> {t('free')} {t('shipping')} $40+</span>
            <span className="flex items-center gap-1.5"><Leaf size={17} /> Direct trade</span>
          </div>
        </div>
        <div className="roast-transition rounded-[2rem] border border-[#e5d9c3] bg-gradient-to-b from-[#f7ecd7] to-[#efe0c2] p-4 shadow-sm">
          <CoffeeVisual roast={roast} className="mx-auto w-full max-w-md" />
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <span className="text-sm font-bold text-[#6b5a44]">{t('notesLabel')}:</span>
            {roastInfo.notes.map(n => (
              <span key={n} className="rounded-full bg-[#3b2416] px-3 py-1 text-xs font-bold text-[#f5e6c8]">{t(n)}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Roast selector */}
      <section id="roast" className="mx-auto max-w-6xl px-4 pb-14">
        <h2 className="font-display text-3xl font-bold">{t('roastTitle')}</h2>
        <p className="mt-2 max-w-2xl text-[#6b5a44]">{t('roastSub')}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {(['light', 'medium', 'dark'] as Roast[]).map(r => {
            const info = ROASTS[r]
            const active = roast === r
            return (
              <button key={r} onClick={() => setRoast(r)} className={`roast-transition rounded-3xl border-2 p-5 text-start transition ${active ? 'border-[#3b2416] bg-white shadow-md' : 'border-[#e5d9c3] bg-white/60 hover:border-[#c9b48f]'}`} aria-pressed={active}>
                <span className="flex items-center gap-3">
                  <BeanArt roast={r} className="h-12 w-12 shrink-0" />
                  <span>
                    <span className="block font-display text-xl font-bold">{t(info.labelKey)}</span>
                    <span className="mt-0.5 flex gap-1.5">
                      {info.notes.map(n => <span key={n} className="rounded-full bg-[#f1e7d3] px-2 py-0.5 text-[11px] font-bold text-[#6b5a44]">{t(n)}</span>)}
                    </span>
                  </span>
                  {active && <Check size={20} weight="bold" className="ms-auto text-[#b45309]" />}
                </span>
                <span className="mt-3 block text-sm leading-relaxed text-[#6b5a44]">{t(info.descKey)}</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Shop */}
      <section id="shop" className="border-y border-[#e5d9c3] bg-[#f3e9d6]/60 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-display text-3xl font-bold">{t('shopTitle')}</h2>
          <p className="mt-2 max-w-2xl text-[#6b5a44]">{t('shopSub')}</p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <MagnifyingGlass size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[#8a7a63]" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('searchPlaceholder')} className="w-full rounded-full border border-[#d8cbb2] bg-white py-2.5 ps-10 pe-4 text-sm outline-none focus:border-[#b45309]" />
              {search && <button onClick={() => setSearch('')} className="absolute end-3 top-1/2 -translate-y-1/2 text-[#8a7a63] hover:text-[#3b2416]" aria-label={t('clearSearch')}><X size={16} /></button>}
            </div>
            <div className="flex gap-2" role="group" aria-label={t('filterAll')}>
              {(['all', 'single', 'blend'] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-2 text-sm font-bold ${filter === f ? 'bg-[#3b2416] text-[#faf5ec]' : 'border border-[#d8cbb2] bg-white hover:bg-[#f1e7d3]'}`}>
                  {t(f === 'all' ? 'filterAll' : f === 'single' ? 'filterSingle' : 'filterBlend')}
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <p className="mt-10 rounded-3xl bg-white p-8 text-center font-semibold text-[#6b5a44]">{t('searchNoResults')}</p>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map(p => {
                const g = grinds[p.id] ?? 'whole'
                const added = addedId === p.id + g
                return (
                  <article key={p.id} className="flex flex-col rounded-3xl border border-[#e5d9c3] bg-white p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <BeanArt roast={roast} className="h-16 w-16" />
                      <div className="text-end">
                        <span className="block font-display text-2xl font-bold">{money(p.price)}</span>
                        <span className="text-xs font-semibold text-[#8a7a63]">{t('perBag')} · 250 g</span>
                      </div>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-bold">{t(p.nameKey)}</h3>
                    <p className="mt-1 flex-1 text-sm leading-relaxed text-[#6b5a44]">{t(p.descKey)}</p>
                    <span className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#f1e7d3] px-3 py-1 text-xs font-bold text-[#6b5a44]">
                      <Globe size={14} /> {t(p.kind === 'single' ? 'filterSingle' : 'filterBlend')}
                    </span>
                    <label className="mt-4 block text-xs font-extrabold uppercase tracking-wider text-[#8a7a63]">{t('grindLabel')}</label>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {GRINDS.map(gr => (
                        <button key={gr} onClick={() => setGrinds(prev => ({ ...prev, [p.id]: gr }))} className={`rounded-full px-3 py-1.5 text-xs font-bold ${g === gr ? 'bg-[#b45309] text-white' : 'border border-[#d8cbb2] hover:bg-[#f1e7d3]'}`}>
                          {t(GRIND_KEYS[gr])}
                        </button>
                      ))}
                    </div>
                    <button onClick={() => addBean(p)} className={`mt-4 flex items-center justify-center gap-2 rounded-full py-2.5 font-bold transition ${added ? 'bg-[#15803d] text-white' : 'bg-[#3b2416] text-[#faf5ec] hover:bg-[#5a3a22]'}`}>
                      {added ? <><Check size={18} weight="bold" /> {t('added')}</> : <><ShoppingBag size={18} weight="fill" /> {t('addToCart')} — {money(p.price)}</>}
                    </button>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Brew guide */}
      <section id="guide" className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-display text-3xl font-bold">{t('guideTitle')}</h2>
        <p className="mt-2 max-w-2xl text-[#6b5a44]">{t('guideSub')}</p>
        <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <ol className="space-y-2">
            {STEPS.map(n => (
              <li key={n}>
                <button onClick={() => setActiveStep(n)} className={`flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-start transition ${activeStep === n ? 'border-[#b45309] bg-white shadow-md' : 'border-[#e5d9c3] bg-white/60 hover:border-[#c9b48f]'}`} aria-current={activeStep === n}>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-lg font-bold ${activeStep === n ? 'bg-[#b45309] text-white' : 'bg-[#f1e7d3] text-[#6b5a44]'}`}>{n}</span>
                  <span className="flex-1 font-bold">{t(`step${n}Title`)}</span>
                  <span className="flex items-center gap-1 text-sm font-semibold text-[#8a7a63]"><Timer size={15} /> {t(`step${n}Time`)}</span>
                </button>
              </li>
            ))}
          </ol>
          <div key={activeStep} className="fade-up rounded-3xl border border-[#e5d9c3] bg-white p-6 shadow-sm md:p-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#b45309]">{t('guideStep')} {activeStep} / 6</p>
            <h3 className="mt-2 font-display text-2xl font-bold">{t(`step${activeStep}Title`)}</h3>
            <p className="mt-3 leading-relaxed text-[#6b5a44]">{t(`step${activeStep}Detail`)}</p>
            <p className="mt-4 flex items-center gap-2 text-sm font-bold"><Timer size={17} className="text-[#b45309]" /> {t(`step${activeStep}Time`)}</p>
            <div className="mt-6 flex gap-3">
              <button disabled={activeStep === 1} onClick={() => setActiveStep(s => Math.max(1, s - 1))} className="rounded-full border border-[#d8cbb2] px-5 py-2.5 font-bold disabled:opacity-40">← {t('prevStep')}</button>
              <button disabled={activeStep === 6} onClick={() => setActiveStep(s => Math.min(6, s + 1))} className="flex items-center gap-2 rounded-full bg-[#3b2416] px-5 py-2.5 font-bold text-[#faf5ec] disabled:opacity-40">
                {activeStep === 6 ? t('step6Title') : t('nextStep')} <ArrowRight size={16} />
              </button>
            </div>
            <div className="mt-6 h-2 overflow-hidden rounded-full bg-[#f1e7d3]">
              <div className="h-full rounded-full bg-[#b45309] transition-all duration-500" style={{ width: `${(activeStep / 6) * 100}%` }} />
            </div>
          </div>
        </div>
      </section>

      {/* Subscription */}
      <section id="subscribe" className="border-y border-[#e5d9c3] bg-[#3b2416] py-14 text-[#faf5ec]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold">{t('subTitle')}</h2>
            <p className="mt-2 max-w-md leading-relaxed text-[#e8dcc3]">{t('subSub')}</p>
            <div className="mt-6 rounded-3xl bg-[#4a2f1c] p-5">
              <p className="text-sm font-bold text-[#e8dcc3]">{t('subSummary')}</p>
              <p className="mt-1 font-display text-2xl font-bold">{t('prodHouse')}</p>
              <p className="mt-1 text-sm text-[#d8cbb2]">{t('prodHouseDesc')}</p>
              <p className="mt-3 flex items-center gap-2 text-sm font-semibold"><Drop size={16} className="text-[#fbbf24]" /> {t('roastLabel')}: {t(ROASTS[roast].labelKey)}</p>
            </div>
          </div>
          <div className="rounded-3xl bg-[#faf5ec] p-6 text-[#292017] shadow-lg">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#8a7a63]">{t('freqLabel')}</label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(['weekly', 'biweekly', 'monthly'] as Freq[]).map(f => (
                <button key={f} onClick={() => setFreq(f)} className={`rounded-2xl border-2 px-2 py-3 text-sm font-bold ${freq === f ? 'border-[#b45309] bg-[#fdf3e0]' : 'border-[#e5d9c3] hover:border-[#c9b48f]'}`}>
                  {t(FREQ_KEYS[f])}
                  <span className="block text-xs font-semibold text-[#b45309]">−{Math.round(SUB_DISCOUNT[f] * 100)}%</span>
                </button>
              ))}
            </div>
            <label className="mt-5 block text-xs font-extrabold uppercase tracking-wider text-[#8a7a63]">{t('bagsLabel')}</label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[1, 2, 3].map(n => (
                <button key={n} onClick={() => setBags(n)} className={`rounded-2xl border-2 px-2 py-3 text-sm font-bold ${bags === n ? 'border-[#b45309] bg-[#fdf3e0]' : 'border-[#e5d9c3] hover:border-[#c9b48f]'}`}>
                  {t(n === 1 ? 'bag1' : n === 2 ? 'bag2' : 'bag3')}
                </button>
              ))}
            </div>
            <div className="mt-6 flex items-end justify-between border-t border-[#e5d9c3] pt-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#8a7a63]">{t('subPrice')} · {t('subPerDelivery')}</p>
                <p className="font-display text-3xl font-bold">{money(subTotal)}</p>
                <p className="text-sm font-semibold text-[#15803d]">{t('subDiscount')}: −{money(bags * SUB_BASE * subDiscount)}</p>
              </div>
              <p className="text-sm font-semibold text-[#8a7a63]">{money(subUnit)} / {t('perBag')}</p>
            </div>
            <button onClick={addSub} className={`mt-5 flex w-full items-center justify-center gap-2 rounded-full py-3 font-bold transition ${addedId === 'subscription' + freq ? 'bg-[#15803d] text-white' : 'bg-[#3b2416] text-[#faf5ec] hover:bg-[#5a3a22]'}`}>
              {addedId === 'subscription' + freq ? <><Check size={18} weight="bold" /> {t('added')}</> : <><Coffee size={18} weight="fill" /> {t('subAdd')}</>}
            </button>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="rounded-3xl border border-[#e5d9c3] bg-white p-8 text-center shadow-sm md:p-10">
          <h2 className="font-display text-3xl font-bold">{t('aboutTitle')}</h2>
          <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-[#6b5a44]">{t('aboutText')}</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e5d9c3] bg-[#f3e9d6]/60 py-10">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <p className="font-display text-xl font-bold tracking-[0.18em]">{t('brand')}</p>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#6b5a44]">{t('footerNote')}</p>
          <p className="mx-auto mt-2 max-w-2xl text-xs leading-relaxed text-[#8a7a63]">{t('footerSource')}</p>
          <p className="mt-3 text-xs text-[#8a7a63]">{t('footerRights')}</p>
        </div>
      </footer>

      {/* Cart drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={() => setCartOpen(false)}>
          <aside className="drawer-slide flex h-full w-full max-w-md flex-col bg-[#faf5ec] shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#e5d9c3] px-5 py-4">
              <h2 className="font-display text-2xl font-bold">{step === 'checkout' ? t('checkoutTitle') : step === 'done' ? t('orderDone') : t('cartTitle')}</h2>
              <button onClick={() => setCartOpen(false)} className="rounded-full p-2 hover:bg-[#f1e7d3]" aria-label={t('close')}><X size={20} /></button>
            </div>

            {step === 'cart' && (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  {cart.length === 0 ? (
                    <div className="py-16 text-center">
                      <Coffee size={44} className="mx-auto text-[#c9b48f]" />
                      <p className="mt-4 font-semibold text-[#6b5a44]">{t('cartEmpty')}</p>
                      <button onClick={() => setCartOpen(false)} className="mt-5 rounded-full bg-[#3b2416] px-6 py-2.5 font-bold text-[#faf5ec]">{t('cartBrowse')}</button>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {cart.map((item, idx) => {
                        const p = PRODUCTS.find(x => x.id === item.id)
                        const title = item.sub ? t('subSummary') : p ? t(p.nameKey) : item.id
                        const detail = item.sub ? `${t(FREQ_KEYS[item.grind as Freq])} · ${item.qty} × ${t('perBag')}` : t(GRIND_KEYS[item.grind as Grind] ?? 'grindWhole')
                        const price = itemPrice(item)
                        return (
                          <li key={idx} className="flex gap-3 rounded-2xl border border-[#e5d9c3] bg-white p-3">
                            <BeanArt roast={roast} className="h-12 w-12 shrink-0" />
                            <div className="min-w-0 flex-1">
                              <p className="font-bold leading-snug">{title}</p>
                              <p className="text-xs font-semibold text-[#8a7a63]">{detail}</p>
                              <div className="mt-2 flex items-center gap-2">
                                <button onClick={() => setQty(idx, item.qty - 1)} className="rounded-full border border-[#d8cbb2] p-1 hover:bg-[#f1e7d3]" aria-label={t('qtyLabel')}><Minus size={14} /></button>
                                <span className="w-6 text-center text-sm font-bold">{item.qty}</span>
                                <button onClick={() => setQty(idx, item.qty + 1)} className="rounded-full border border-[#d8cbb2] p-1 hover:bg-[#f1e7d3]" aria-label={t('qtyLabel')}><Plus size={14} /></button>
                                <button onClick={() => removeItem(idx)} className="ms-auto flex items-center gap-1 text-xs font-bold text-[#b91c1c] hover:underline"><Trash size={14} /> {t('remove')}</button>
                              </div>
                            </div>
                            <p className="font-bold">{money(item.sub ? price : price * item.qty)}</p>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
                {cart.length > 0 && (
                  <div className="border-t border-[#e5d9c3] px-5 py-4">
                    <div className="space-y-1 text-sm font-semibold">
                      <p className="flex justify-between"><span>{t('subtotal')}</span><span>{money(subtotal)}</span></p>
                      <p className="flex justify-between"><span>{t('shipping')}</span><span>{shipping === 0 ? t('free') : money(shipping)}</span></p>
                      <p className="flex justify-between border-t border-[#e5d9c3] pt-2 text-base font-extrabold"><span>{t('total')}</span><span>{money(total)}</span></p>
                    </div>
                    <p className="mt-2 text-xs text-[#8a7a63]">{t('checkoutNote')}</p>
                    <button onClick={() => setStep('checkout')} className="mt-3 w-full rounded-full bg-[#3b2416] py-3 font-bold text-[#faf5ec] hover:bg-[#5a3a22]">{t('checkout')} — {money(total)}</button>
                    <button onClick={() => setCartOpen(false)} className="mt-2 w-full rounded-full border border-[#d8cbb2] py-2.5 font-bold hover:bg-[#f1e7d3]">{t('continueShopping')}</button>
                  </div>
                )}
              </>
            )}

            {step === 'checkout' && (
              <div className="flex-1 overflow-y-auto px-5 py-4">
                <div className="space-y-4">
                  {([
                    ['name', 'name', 'text'],
                    ['email', 'email', 'email'],
                    ['address', 'address', 'text'],
                    ['city', 'city', 'text'],
                  ] as const).map(([key, field, type]) => (
                    <div key={field}>
                      <label className="mb-1 block text-sm font-bold">{t(key)}</label>
                      <input type={type} value={form[field]} onChange={e => setForm(prev => ({ ...prev, [field]: e.target.value }))} className="w-full rounded-2xl border border-[#d8cbb2] bg-white px-4 py-2.5 outline-none focus:border-[#b45309]" />
                      {errors[field] && <p className="mt-1 text-xs font-bold text-[#b91c1c]">{t(errors[field])}</p>}
                    </div>
                  ))}
                </div>
                <p className="mt-4 rounded-2xl bg-[#f1e7d3] p-3 text-sm font-semibold text-[#6b5a44]">{t('checkoutNote')}</p>
                <button onClick={placeOrder} className="mt-4 w-full rounded-full bg-[#3b2416] py-3 font-bold text-[#faf5ec] hover:bg-[#5a3a22]">{t('placeOrder')} — {money(total)}</button>
                <button onClick={() => setStep('cart')} className="mt-2 w-full rounded-full border border-[#d8cbb2] py-2.5 font-bold hover:bg-[#f1e7d3]">{t('backToCart')}</button>
              </div>
            )}

            {step === 'done' && (
              <div className="flex-1 overflow-y-auto px-5 py-10 text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#15803d] text-white"><Check size={30} weight="bold" /></span>
                <h3 className="mt-4 font-display text-2xl font-bold">{t('orderDone')}</h3>
                <p className="mx-auto mt-2 max-w-xs leading-relaxed text-[#6b5a44]">{t('orderThanks')}</p>
                <p className="mt-5 text-xs font-extrabold uppercase tracking-wider text-[#8a7a63]">{t('orderNumber')}</p>
                <p className="font-display text-2xl font-bold tracking-widest">{orderNo}</p>
                <p className="mt-2 text-sm font-semibold text-[#8a7a63]">{t('demoLabel')}</p>
                <button onClick={() => { setCartOpen(false); setStep('cart') }} className="mt-6 rounded-full bg-[#3b2416] px-6 py-3 font-bold text-[#faf5ec]">{t('continueShopping')}</button>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
