import Head from 'next/head'
import { useState, useEffect, useRef } from 'react'
import { MOCK_TRANSACTIONS, totalMonthly, unusedMonthly, calcYearly, CATEGORIES } from '../lib/subscriptions'
import s from '../styles/Home.module.css'

// ── Helpers ─────────────────────────────────────────────────────────
const fmt = (n) => n.toFixed(2)
const fmtK = (n) => n >= 1000 ? `${(n/1000).toFixed(1)}k` : fmt(n)

function DifficultyPip({ level }) {
  const map = { easy: ['#00c896','#00c896','#333'], medium: ['#f59e0b','#f59e0b','#333'], hard: ['#ff4d4d','#ff4d4d','#ff4d4d'] }
  const cols = map[level] || map.easy
  return (
    <span className={s.diff}>
      {cols.map((c,i) => <span key={i} style={{ background: c }} />)}
    </span>
  )
}

// ── Cancel Modal ─────────────────────────────────────────────────────
function CancelModal({ sub, onClose, onCancelled }) {
  const [tab, setTab] = useState('letter')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setLoading(true)
    setData(null)
    const action = tab === 'negotiate' ? 'negotiate' : 'cancel_letter'
    fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, subscription: sub })
    })
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [tab, sub])

  const copy = (text) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={s.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={s.modal}>
        <div className={s.modalHead}>
          <div>
            <div className={s.modalTitle}>Cancel {sub.name}</div>
            <div className={s.modalSub}>Saves you <span className={s.cyan}>${fmt(sub.amount)}/mo</span> · ${fmt(calcYearly(sub.amount, sub.cycle))}/yr</div>
          </div>
          <button className={s.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div className={s.modalTabs}>
          <button className={`${s.mtab} ${tab==='letter'?s.mtabOn:''}`} onClick={() => setTab('letter')}>Cancel letter</button>
          <button className={`${s.mtab} ${tab==='negotiate'?s.mtabOn:''}`} onClick={() => setTab('negotiate')}>Negotiate discount</button>
          {sub.cancelUrl && (
            <a href={sub.cancelUrl} target="_blank" rel="noopener noreferrer" className={s.directBtn}>
              Cancel directly →
            </a>
          )}
        </div>

        <div className={s.modalBody}>
          {loading && (
            <div className={s.aiLoading}>
              <div className={s.pulse} />
              <span>AI generating {tab === 'negotiate' ? 'negotiation script' : 'cancellation letter'}…</span>
            </div>
          )}

          {!loading && data && tab === 'letter' && (
            <>
              <div className={s.emailWrap}>
                <div className={s.emailField}><span className={s.fieldLabel}>Subject</span> {data.subject}</div>
                <div className={s.emailBody}>{data.body}</div>
              </div>
              {data.tip && <div className={s.tipBox}>💡 {data.tip}</div>}
              <div className={s.modalActions}>
                <button className={s.copyPrimary} onClick={() => copy(`Subject: ${data.subject}\n\n${data.body}`)}>
                  {copied ? '✓ Copied to clipboard' : 'Copy email'}
                </button>
                <button className={s.cancelledBtn} onClick={() => { onCancelled(sub.id); onClose() }}>
                  Mark as cancelled
                </button>
              </div>
            </>
          )}

          {!loading && data && tab === 'negotiate' && (
            <>
              <div className={s.scriptWrap}>
                <div className={s.scriptLabel}>Say this to support:</div>
                <div className={s.scriptBody}>{data.script}</div>
              </div>
              <div className={s.negotiateStats}>
                <div className={s.negStat}><span className={s.negVal}>{data.expectedDiscount}</span><span className={s.negLabel}>expected discount</span></div>
              </div>
              {data.tip && <div className={s.tipBox}>💡 {data.tip}</div>}
              <button className={s.copyPrimary} onClick={() => copy(data.script)}>
                {copied ? '✓ Copied' : 'Copy script'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// ── AI Insight Panel ─────────────────────────────────────────────────
function InsightPanel({ subs }) {
  const [insight, setInsight] = useState(null)
  const [loading, setLoading] = useState(false)

  const analyse = async () => {
    setLoading(true)
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'analyse', subscriptions: subs })
    })
    const data = await res.json()
    setInsight(data)
    setLoading(false)
  }

  return (
    <div className={s.insightPanel}>
      <div className={s.insightHead}>
        <div>
          <div className={s.insightTitle}>AI spending analysis</div>
          <div className={s.insightSub}>Get a personalised breakdown of your subscription waste</div>
        </div>
        <button className={s.analyseBtn} onClick={analyse} disabled={loading}>
          {loading ? <span className={s.spinSmall} /> : '⚡'} {loading ? 'Analysing…' : 'Analyse now'}
        </button>
      </div>

      {insight && (
        <div className={s.insightResult}>
          <div className={s.wastBar}>
            <div className={s.wastLabel}>Waste score</div>
            <div className={s.wastTrack}>
              <div className={s.wastFill} style={{ width: `${insight.wastScore}%`, background: insight.wastScore > 70 ? 'var(--red)' : insight.wastScore > 40 ? 'var(--amber)' : 'var(--green)' }} />
            </div>
            <div className={s.wastNum} style={{ color: insight.wastScore > 70 ? 'var(--red)' : insight.wastScore > 40 ? 'var(--amber)' : 'var(--green)' }}>{insight.wastScore}/100</div>
          </div>
          <div className={s.verdictText}>"{insight.verdict}"</div>
          <div className={s.insightGrid}>
            <div className={s.insightCard}>
              <div className={s.icLabel}>Top cuts</div>
              {Array.isArray(insight.topCuts) ? insight.topCuts.map((c,i) => (
                <div key={i} className={s.cutItem}>→ {c}</div>
              )) : <div className={s.cutItem}>{insight.topCuts}</div>}
            </div>
            <div className={s.insightCard}>
              <div className={s.icLabel}>Potential savings</div>
              <div className={s.savingsNum}>{insight.savings}</div>
              <div className={s.icLabel} style={{marginTop:'12px'}}>Key insight</div>
              <div className={s.insightText}>{insight.insight}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Burning Counter (signature element) ─────────────────────────────
function BurningCounter({ monthly }) {
  const [elapsed, setElapsed] = useState(0)
  const start = useRef(Date.now())

  useEffect(() => {
    const id = setInterval(() => setElapsed((Date.now() - start.current) / 1000), 100)
    return () => clearInterval(id)
  }, [])

  const burned = (monthly / 30 / 24 / 3600) * elapsed
  return (
    <div className={s.burner}>
      <div className={s.burnerLabel}>Burning since you opened this page</div>
      <div className={s.burnerNum}>${burned.toFixed(6)}</div>
      <div className={s.burnerSub}>${fmt(monthly / 30 / 24)}/hr · ${fmt(monthly)}/mo total</div>
    </div>
  )
}

// ── Main Page ────────────────────────────────────────────────────────
export default function Home() {
  const [view, setView] = useState('landing') // landing | dashboard
  const [subs, setSubs] = useState(MOCK_TRANSACTIONS)
  const [filter, setFilter] = useState('All')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('amount')
  const [connecting, setConnecting] = useState(false)

  const monthly = totalMonthly(subs.filter(s => s.status !== 'cancelled'))
  const waste = unusedMonthly(subs.filter(s => s.status !== 'cancelled'))
  const yearly = monthly * 12

  const markCancelled = (id) => setSubs(prev => prev.map(s => s.id === id ? { ...s, status: 'cancelled' } : s))

  const filtered = subs
    .filter(s => filter === 'All' || s.category === filter)
    .filter(s => s.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sort === 'amount' ? b.amount - a.amount : a.name.localeCompare(b.name))

  const connectBank = () => {
    setConnecting(true)
    setTimeout(() => { setConnecting(false); setView('dashboard') }, 2200)
  }

  if (view === 'landing') return (
    <>
      <Head>
        <title>SubZero — Kill your wasted subscriptions</title>
        <meta name="description" content="Find and cancel subscriptions you forgot about. Stop burning money." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>❄️</text></svg>" />
      </Head>

      <div className={s.landing}>
        <nav className={s.nav}>
          <div className={s.logo}>Sub<span>Zero</span></div>
          <div className={s.navRight}>
            <a href="#how" className={s.navLink}>How it works</a>
            <a href="#pricing" className={s.navLink}>Pricing</a>
            <button className={s.navCta} onClick={() => setView('dashboard')}>Open app</button>
          </div>
        </nav>

        <section className={s.hero}>
          <div className={s.heroBadge}>❄️ Kill your subscriptions</div>
          <h1 className={s.heroH}>
            You're paying for<br />
            <span className={s.heroAccent}>subscriptions you forgot.</span>
          </h1>
          <p className={s.heroP}>
            The average Australian wastes $348/year on unused subscriptions. SubZero finds them all, ranks them by waste, and cancels them in one tap — with AI-written cancellation letters ready to send.
          </p>

          <div className={s.heroCtas}>
            <button className={s.ctaPrimary} onClick={connectBank} disabled={connecting}>
              {connecting ? <><span className={s.spinSmall}/> Scanning your bank…</> : 'Connect bank & scan free'}
            </button>
            <button className={s.ctaSecondary} onClick={() => setView('dashboard')}>
              View demo dashboard →
            </button>
          </div>
          <div className={s.heroNote}>No card. Bank connection uses read-only access.</div>

          <div className={s.heroStats}>
            <div className={s.hstat}><span className={s.mono} style={{fontSize:'22px',fontWeight:600,color:'var(--cyan)'}}>$348</span><span>avg wasted per year</span></div>
            <div className={s.hdot}/>
            <div className={s.hstat}><span className={s.mono} style={{fontSize:'22px',fontWeight:600,color:'var(--cyan)'}}>12</span><span>avg subscriptions per person</span></div>
            <div className={s.hdot}/>
            <div className={s.hstat}><span className={s.mono} style={{fontSize:'22px',fontWeight:600,color:'var(--cyan)'}}>3 min</span><span>to find & cancel waste</span></div>
          </div>
        </section>

        {/* Preview card */}
        <section className={s.previewSection}>
          <div className={s.previewCard}>
            <div className={s.previewHeader}>
              <span className={s.previewDot} style={{background:'#ff4d4d'}}/>
              <span className={s.previewDot} style={{background:'#f59e0b'}}/>
              <span className={s.previewDot} style={{background:'#00c896'}}/>
              <span style={{marginLeft:'auto',fontSize:12,color:'var(--text3)'}}>subzero.app — dashboard</span>
            </div>
            {[
              { name:'Adobe Creative', amount:89.99, status:'unused', logo:'🎨' },
              { name:'Gym Membership', amount:49.95, status:'unused', logo:'💪' },
              { name:'Disney+', amount:13.99, status:'unused', logo:'🏰' },
            ].map(sub => (
              <div key={sub.name} className={s.previewRow}>
                <span className={s.previewIcon}>{sub.logo}</span>
                <span className={s.previewName}>{sub.name}</span>
                <span className={s.previewBadge}>unused</span>
                <span className={s.mono} style={{color:'var(--red)',fontWeight:500}}>${sub.amount}/mo</span>
                <span className={s.previewCancel}>Cancel →</span>
              </div>
            ))}
            <div className={s.previewFooter}>
              <span style={{color:'var(--text2)',fontSize:13}}>3 unused subscriptions detected</span>
              <span className={s.mono} style={{color:'var(--red)',fontWeight:600}}>$153.93 wasted/mo</span>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className={s.howSection} id="how">
          <div className={s.sectionLabel}>How it works</div>
          <h2 className={s.sectionH}>Three steps to stop the bleeding</h2>
          <div className={s.steps}>
            {[
              { n:'01', title:'Connect your bank', body:'Read-only connection via Basiq (AU open banking). We see transactions — never credentials, never the ability to move money.' },
              { n:'02', title:'AI finds every subscription', body:'Recurring charges are detected and categorised automatically. You see how much each one costs per year, not just per month.' },
              { n:'03', title:'One-tap cancel', body:'For each subscription: a direct cancel link, an AI-written cancellation email, or a negotiation script to get a discount instead.' },
            ].map(step => (
              <div key={step.n} className={s.step}>
                <div className={s.stepN}>{step.n}</div>
                <h3 className={s.stepTitle}>{step.title}</h3>
                <p className={s.stepBody}>{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section className={s.pricingSection} id="pricing">
          <div className={s.sectionLabel}>Pricing</div>
          <h2 className={s.sectionH}>Free until it saves you money</h2>
          <div className={s.plans}>
            <div className={s.plan}>
              <div className={s.planName}>Free</div>
              <div className={s.mono} style={{fontSize:36,fontWeight:600,margin:'8px 0 20px'}}>$0</div>
              <ul className={s.planFeats}>
                {['Connect 1 bank account','Detect up to 10 subscriptions','AI cancellation letters','Direct cancel links'].map(f=><li key={f}>{f}</li>)}
              </ul>
              <button className={s.planBtn} onClick={() => setView('dashboard')}>Get started</button>
            </div>
            <div className={`${s.plan} ${s.planPro}`}>
              <div className={s.planProBadge}>Most popular</div>
              <div className={s.planName}>Pro</div>
              <div className={s.mono} style={{fontSize:36,fontWeight:600,margin:'8px 0 4px',color:'var(--cyan)'}}>$4.99<span style={{fontSize:16,fontWeight:400,color:'var(--text2)'}}>/mo</span></div>
              <div style={{fontSize:12,color:'var(--text2)',marginBottom:20}}>Pays for itself by month 1</div>
              <ul className={s.planFeats}>
                {['Unlimited bank accounts','Unlimited subscriptions','AI negotiation scripts','Family sharing (up to 5)','Cancellation tracking','Email reminders for free trials'].map(f=><li key={f}>{f}</li>)}
              </ul>
              <button className={`${s.planBtn} ${s.planBtnPro}`} onClick={() => setView('dashboard')}>Start free trial</button>
            </div>
          </div>
        </section>

        <footer className={s.footer}>
          <div className={s.logo}>Sub<span>Zero</span></div>
          <div style={{fontSize:13,color:'var(--text3)'}}>Cut your subscriptions. Keep your money. · Built with Claude AI</div>
        </footer>
      </div>
    </>
  )

  // ── Dashboard ──────────────────────────────────────────────────────
  const active = subs.filter(s => s.status === 'active').length
  const unused = subs.filter(s => s.status === 'unused').length
  const cancelled = subs.filter(s => s.status === 'cancelled').length
  const savedTotal = subs.filter(s => s.status === 'cancelled').reduce((t, s) => t + s.amount, 0)

  return (
    <>
      <Head>
        <title>SubZero — Dashboard</title>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>❄️</text></svg>" />
      </Head>

      <div className={s.dashShell}>
        <nav className={s.dashNav}>
          <button className={s.logo} onClick={() => setView('landing')} style={{background:'none',border:'none',color:'inherit',cursor:'pointer'}}>Sub<span>Zero</span></button>
          <div className={s.dashNavCenter}>
            <div className={s.navPill}>
              <span className={s.navPillDot} />
              {subs.filter(s=>s.status==='unused').length} unused subscriptions detected
            </div>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:12}}>
            <span className={s.proTag}>Free plan</span>
            <button className={s.upgradeSmall}>Upgrade $4.99/mo</button>
          </div>
        </nav>

        <div className={s.dashMain}>
          {/* Stats row */}
          <div className={s.statsRow}>
            <div className={s.statCard}>
              <div className={s.statLabel}>Monthly spend</div>
              <div className={`${s.statVal} ${s.mono}`}>${fmt(monthly)}</div>
              <div className={s.statSub}>${fmt(yearly)}/year</div>
            </div>
            <div className={`${s.statCard} ${s.statCardRed}`}>
              <div className={s.statLabel}>Monthly waste</div>
              <div className={`${s.statVal} ${s.mono}`} style={{color:'var(--red)'}}>${fmt(waste)}</div>
              <div className={s.statSub}>{unused} unused subs</div>
            </div>
            <div className={`${s.statCard} ${s.statCardGreen}`}>
              <div className={s.statLabel}>Saved so far</div>
              <div className={`${s.statVal} ${s.mono}`} style={{color:'var(--green)'}}>${fmt(savedTotal)}/mo</div>
              <div className={s.statSub}>{cancelled} cancelled</div>
            </div>
            <BurningCounter monthly={monthly} />
          </div>

          {/* AI Insight */}
          <InsightPanel subs={subs.filter(s=>s.status!=='cancelled')} />

          {/* Subscription list */}
          <div className={s.listSection}>
            <div className={s.listHead}>
              <div className={s.listTitle}>All subscriptions</div>
              <div className={s.listControls}>
                <input
                  className={s.searchInput}
                  placeholder="Search…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                <select className={s.sortSelect} value={sort} onChange={e => setSort(e.target.value)}>
                  <option value="amount">Sort: highest cost</option>
                  <option value="name">Sort: A–Z</option>
                </select>
              </div>
            </div>

            <div className={s.catRow}>
              {CATEGORIES.map(c => (
                <button key={c} className={`${s.catBtn} ${filter===c?s.catOn:''}`} onClick={() => setFilter(c)}>{c}</button>
              ))}
            </div>

            <div className={s.subList}>
              {filtered.length === 0 && (
                <div className={s.emptyList}>No subscriptions match your filter.</div>
              )}
              {filtered.map(sub => (
                <div key={sub.id} className={`${s.subRow} ${sub.status==='cancelled'?s.subCancelled:''}`}>
                  <div className={s.subIcon} style={{background: sub.color+'22', border:`1px solid ${sub.color}44`}}>{sub.logo}</div>
                  <div className={s.subInfo}>
                    <div className={s.subName}>{sub.name}</div>
                    <div className={s.subMeta}>{sub.category} · Next charge: {sub.nextCharge}</div>
                  </div>
                  <div className={s.subMiddle}>
                    {sub.status === 'unused' && <span className={s.unusedBadge}>unused</span>}
                    {sub.status === 'active' && <span className={s.activeBadge}>active</span>}
                    {sub.status === 'cancelled' && <span className={s.cancelledBadge}>cancelled ✓</span>}
                    <DifficultyPip level={sub.difficulty} />
                  </div>
                  <div className={s.subAmount}>
                    <div className={`${s.mono} ${s.subPrice}`} style={{color: sub.status==='cancelled'?'var(--text3)':sub.status==='unused'?'var(--red)':'var(--text)'}}>
                      ${fmt(sub.amount)}<span style={{fontWeight:400,fontSize:12,color:'var(--text3)'}}>/mo</span>
                    </div>
                    <div className={`${s.mono}`} style={{fontSize:12,color:'var(--text3)'}}>
                      ${fmt(calcYearly(sub.amount, sub.cycle))}/yr
                    </div>
                  </div>
                  <div className={s.subActions}>
                    {sub.status !== 'cancelled' ? (
                      <button className={s.killBtn} onClick={() => setCancelTarget(sub)}>
                        Cancel →
                      </button>
                    ) : (
                      <button className={s.undoBtn} onClick={() => setSubs(p=>p.map(x=>x.id===sub.id?{...x,status:'active'}:x))}>
                        Undo
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {cancelTarget && (
        <CancelModal
          sub={cancelTarget}
          onClose={() => setCancelTarget(null)}
          onCancelled={markCancelled}
        />
      )}
    </>
  )
}
