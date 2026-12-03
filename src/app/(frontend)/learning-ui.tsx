'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import type { LearningNode, LearningProgress, AssessmentAttempt } from '@/payload-types'

export type Node = LearningNode
export type ID = Node['id']
export type Progress = LearningProgress
export type Attempt = AssessmentAttempt
export const idOf = (value: unknown): string =>
  value && typeof value === 'object' && 'id' in value ? String(value.id) : String(value ?? '')
export const childrenOf = (nodes: Node[], id: ID) => nodes.filter(n => idOf(n.parent) === String(id))
export function descendants(nodes: Node[], id: ID, seen = new Set<string>()): Node[] {
  if (seen.has(String(id))) return []
  seen.add(String(id))
  return childrenOf(nodes, id).flatMap(n => [n, ...descendants(nodes, n.id, seen)])
}
export const isAssessment = (n: Node) => ['exercise', 'quiz', 'exam'].includes(n.kind)
export const isActivity = (n: Node) => n.kind === 'lesson' || isAssessment(n)
export const inputClass = 'min-h-11 w-full rounded-xl border border-white/15 bg-black/20 px-3 py-3 text-sm text-ivory outline-lime placeholder:text-sage'
export const cardClass = 'min-w-0 rounded-3xl border border-lime/15 bg-panel p-5'

export function Icon({ name, className = '' }: { name: string; className?: string }) {
  const paths: Record<string, ReactNode> = {
    tree: <><path d="M12 22V10m0 5-5-4m5 7 5-4"/><path d="M7 14a4 4 0 0 1-1-7 5 5 0 0 1 9-3 4 4 0 0 1 3 7 3 3 0 0 1-1 5"/></>,
    leaf: <><path d="M20 4C9 3 3 9 6 16s13 1 14-12Z"/><path d="M4 21 15 10"/></>,
    home: <><path d="m3 10 9-7 9 7v10H3Z"/><path d="M9 20v-7h6v7"/></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
    book: <><path d="M12 6v15M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2Z"/></>,
    check: <path d="m5 12 4 4L20 5"/>,
    arrow: <path d="M4 12h16m-6-6 6 6-6 6"/>,
    chevron: <path d="m9 5 7 7-7 7"/>,
    plus: <path d="M12 4v16M4 12h16"/>,
    close: <path d="m6 6 12 12M6 18 18 6"/>,
    search: <><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></>,
    user: <><circle cx="12" cy="7" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/></>,
    chart: <><path d="M4 4v16h17M8 15l4-5 4 2 5-7"/></>,
    lab: <><path d="M9 3h6m-5 0v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M7 15h10"/></>,
    award: <><circle cx="12" cy="9" r="6"/><path d="m8 14-2 8 6-3 6 3-2-8"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    logout: <><path d="M9 4H4v16h5m4-8h9m-4-4 4 4-4 4"/></>,
    code: <path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/>,
    list: <path d="M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01"/>,
    bell: <><path d="M5 9a7 7 0 0 1 14 0c0 7 2 7 2 9H3c0-2 2-2 2-9m5 12h4"/></>,
  }
  return <svg className={`h-5 w-5 shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] ?? paths.leaf}</svg>
}

export function Button({ children, onClick, secondary = false, disabled = false, type = 'button', icon }: {
  children: ReactNode; onClick?: () => void; secondary?: boolean; disabled?: boolean; type?: 'button' | 'submit'; icon?: string
}) {
  return <button type={type} disabled={disabled} onClick={onClick} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:bg-stone-700 disabled:text-stone-200 ${secondary ? 'border border-lime/20 bg-white/5 text-ivory hover:bg-white/10' : 'bg-lime text-forest hover:bg-[#d3f3af]'}`}>{children}{icon && <Icon name={icon}/>}</button>
}

export function Tag({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center gap-1.5 rounded-full border border-lime/15 bg-lime/5 px-2.5 py-1 text-xs font-medium text-lime">{children}</span>
}
export function Kicker({ children }: { children: ReactNode }) {
  return <p className="text-xs font-semibold uppercase tracking-[.2em] text-lime">{children}</p>
}
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const root = ref.current
    const focusable = () => Array.from(root?.querySelectorAll<HTMLElement>('button:not([disabled]), input, select, textarea, a[href]') ?? [])
    ;(focusable()[0] ?? root)?.focus()
    const frame = requestAnimationFrame(() => (focusable()[0] ?? root)?.focus())
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handle = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current()
      if (e.key === 'Tab') {
        const list = focusable()
        const first = list[0], last = list[list.length - 1]
        if (!root?.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? last : first)?.focus() }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
      }
    }
    document.addEventListener('keydown', handle)
    return () => { cancelAnimationFrame(frame); document.body.style.overflow = overflow; document.removeEventListener('keydown', handle); previous?.focus() }
  }, [])
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm md:items-center md:p-6" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="sheet-title" className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] border border-lime/20 bg-[#11251b] p-6 shadow-2xl md:rounded-[28px]">
      <div className="mb-6 flex items-start justify-between gap-4"><h2 id="sheet-title" className="font-display text-3xl">{title}</h2><button autoFocus aria-label="Close dialog" onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15"><Icon name="close"/></button></div>
      {children}
    </div>
  </div>
}
export function Field({ label, value, onChange, multiline = false, type = 'text', required = false }: {
  label: string; value: string; onChange: (s: string) => void; multiline?: boolean; type?: string; required?: boolean
}) {
  return <label className="block space-y-2 text-sm text-sage"><span>{label}</span>{multiline
    ? <textarea required={required} value={value} onChange={e => onChange(e.target.value)} rows={4} className={inputClass}/>
    : <input required={required} type={type} value={value} onChange={e => onChange(e.target.value)} className={inputClass}/>}</label>
}

export function TreeIllustration({ nodes, onSelect, done }: { nodes: Node[]; onSelect: (n: Node) => void; done: (n: Node) => boolean }) {
  const viewport = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (viewport.current) viewport.current.scrollLeft = (600 - viewport.current.clientWidth) / 2
  }, [])
  const root = nodes.find(n => n.kind === 'root')
  const topics = root ? childrenOf(nodes, root.id) : []
  return <div ref={viewport} className="overflow-x-auto"><svg viewBox="0 0 600 390" role="group" aria-label={`Connected learning tree with ${topics.length} main topics and ${nodes.length} nodes. Scroll horizontally to explore.`} className="mx-auto h-[390px] w-[600px] min-w-[600px] overflow-visible">
    <defs><radialGradient id="tree-halo"><stop stopColor="#80ab62" stopOpacity=".18"/><stop offset="1" stopColor="#80ab62" stopOpacity="0"/></radialGradient></defs>
    <ellipse cx="300" cy="210" rx="280" ry="180" fill="url(#tree-halo)"/>
    <path d="M300 65v275m0 0-20 22m20-22 22 22m-22-22v34" stroke="#90b77b" strokeWidth="2" fill="none"/>
    {topics.map((node, i) => {
      const left = i % 2 === 0, row = Math.floor(i / 2), y = 115 + row * 62, x = left ? 154 : 446
      return <g key={node.id}>
        <path d={`M300 ${y-30} Q300 ${y} ${x} ${y}`} fill="none" stroke={done(node) ? '#c1e797' : '#54734d'} strokeWidth="1.5"/>
        {childrenOf(nodes, node.id).slice(0, 5).map((child, j) => <g key={child.id}><path d={`M${x} ${y}q${left ? -22 : 22} 0 ${left ? -30 : 30} ${-18 + j * 9}`} stroke="#66835c" fill="none"/><circle cx={x + (left ? -30 : 30)} cy={y - 18 + j * 9} r="3" fill={done(child) ? '#c1e797' : '#66835c'}/></g>)}
        <foreignObject x={left ? 5 : 345} y={y-22} width="250" height="46">
          <button onClick={() => onSelect(node)} className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border px-3 text-center text-sm text-ivory ${done(node) ? 'border-lime bg-[#2e4c30]' : 'border-lime/25 bg-[#1c3526]'}`}>{done(node) && <Icon name="check" className="!h-4 !w-4"/>}{node.title}</button>
        </foreignObject>
      </g>
    })}
    <foreignObject x="175" y="16" width="250" height="66"><button onClick={() => root && onSelect(root)} className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl border border-lime/60 bg-[#2c4a30] px-4 text-sm font-semibold text-ivory"><Icon name="tree"/>{root?.title ?? 'Your learning tree'}</button></foreignObject>
  </svg></div>
}

export function TreeExplorer({ nodes, onSelect, done, highlighted = [] }: {
  nodes: Node[]; onSelect: (n: Node) => void; done: (n: Node) => boolean; highlighted?: string[]
}) {
  const [view, setView] = useState('map')
  const [search, setSearch] = useState('')
  const [zoom, setZoom] = useState(1)
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set(nodes.filter(n => n.kind === 'topic').map(n => String(n.id))))
  const canvas = useRef<HTMLDivElement>(null)
  const [focus, setFocus] = useState<string | null>(null)
  const root = nodes.find(n => focus ? String(n.id) === focus : n.kind === 'root')
  useEffect(() => {
    const container = canvas.current
    if (container && view === 'map') container.scrollLeft = (container.scrollWidth - container.clientWidth) / 2
  }, [nodes.length, focus, view])
  const matches = nodes.filter(n => n.title.toLowerCase().includes(search.toLowerCase()))
  function branch(node: Node, depth = 0): ReactNode {
    const kids = childrenOf(nodes, node.id)
    const closed = collapsed.has(String(node.id))
    const leaves = descendants(nodes, node.id).filter(isActivity)
    const count = leaves.filter(done).length
    return <div key={node.id} className={view === 'map' ? 'flex w-max flex-col items-center px-3' : 'border-l border-lime/20 pl-4'}>
      <div className={`my-2 flex max-w-[290px] items-center gap-1 rounded-2xl border p-1 ${highlighted.includes(String(node.id)) ? 'border-lime bg-[#345534]' : done(node) ? 'border-lime/60 bg-[#213d28]' : node.kind === 'root' ? 'border-lime/50 bg-[#29442d]' : 'border-white/15 bg-[#14291e]'}`}>
        <button onClick={() => onSelect(node)} className="min-h-14 min-w-[170px] flex-1 px-3 py-2 text-left"><span className="flex items-center gap-2 text-sm font-semibold">{done(node) && <Icon name="check" className="!h-4 !w-4"/>}{node.title}</span><span className="mt-1 block text-xs capitalize text-sage">{node.kind} · {leaves.length ? `${count}/${leaves.length} complete` : `level ${depth}`}</span></button>
        {kids.length > 0 && <button aria-label={`${closed ? 'Expand' : 'Collapse'} ${node.title}`} aria-expanded={!closed} className="h-11 w-11 text-lime" onClick={() => setCollapsed(prev => { const next = new Set(prev); closed ? next.delete(String(node.id)) : next.add(String(node.id)); return next })}>{closed ? '+' : '−'}</button>}
        {node.kind === 'topic' && <button aria-label={`Focus ${node.title}`} className="h-11 w-11 text-lime" onClick={() => setFocus(String(node.id))}>↗</button>}
      </div>
      {!closed && kids.length > 0 && <div className={view === 'map' ? 'flex w-max items-start border-t border-lime/25 pt-5 [&>div]:relative [&>div]:before:absolute [&>div]:before:-top-5 [&>div]:before:h-7 [&>div]:before:border-l [&>div]:before:border-lime/25' : ''}>{kids.map(n => branch(n, depth + 1))}</div>}
    </div>
  }
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-2"><label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4"><Icon name="search"/><input aria-label="Search topics and lessons" placeholder="Find a topic or lesson..." value={search} onChange={e => setSearch(e.target.value)} className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none"/></label>{['map', 'list'].map(v => <button key={v} aria-label={`${v} view`} aria-pressed={view === v} onClick={() => setView(v)} className={`flex h-11 w-11 items-center justify-center rounded-full border border-white/15 ${view === v ? 'bg-lime text-forest' : ''}`}><Icon name={v === 'map' ? 'tree' : 'list'}/></button>)}</div>
    {search ? <div className="space-y-2">{matches.map(n => <button key={n.id} onClick={() => onSelect(n)} className="flex min-h-14 w-full items-center justify-between rounded-2xl border border-white/10 px-4 text-left text-sm">{n.title}<Tag>{n.kind}</Tag></button>)}{!matches.length && <p className="text-sm text-sage">No matching branches. Try another term.</p>}</div> : <>
      <div className="flex items-center justify-between text-sm text-sage"><span>{focus ? root?.title : 'Programming Tutorial System'} · {nodes.length} nodes</span>{focus && <Button secondary onClick={() => setFocus(null)}>Full tree</Button>}</div>
      <div className="relative rounded-3xl border border-lime/15 bg-[#08140e]">
        <div ref={canvas} className="h-[580px] overflow-auto p-6">
          <div className="w-max min-w-full origin-top-left" style={{ zoom: view === 'map' ? zoom : 1 }}>{root ? branch(root) : <p className="p-8 text-sm text-sage">No published content yet.</p>}</div>
        </div>
        {view === 'map' && <div className="absolute bottom-4 right-4 flex items-center gap-1 rounded-full border border-lime/20 bg-forest p-1"><button aria-label="Zoom out" className="h-11 w-11 text-xl" onClick={() => setZoom(z => Math.max(.5, z - .1))}>−</button><span className="min-w-12 text-center text-xs">{Math.round(zoom * 100)}%</span><button aria-label="Zoom in" className="h-11 w-11 text-xl" onClick={() => setZoom(z => Math.min(1.5, z + .1))}>+</button></div>}
      </div>
      <p className="flex flex-wrap gap-4 text-xs text-sage"><span>✓ Completed</span><span>+ Expand branch</span><span>↗ Focus pathway</span><span>Scroll to pan</span></p>
    </>}
  </div>
}

export function LessonContent({ node }: { node: Node }) {
  const [imageFailed, setImageFailed] = useState(false)
  const image = node.diagram && typeof node.diagram === 'object' ? node.diagram : null
  return <div className="space-y-6 text-sm leading-7 text-sage">
    <p>{node.description}</p><div className="space-y-3 text-base leading-8 text-ivory">{(node.explanation || 'Your instructor is preparing this learning material.').split('\n').map((line, i) => {
      const formatted = line.replace(/^##\s+/, '').split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part,j) => part.startsWith('**') ? <strong key={j}>{part.slice(2,-2)}</strong> : part.startsWith('*') ? <em key={j}>{part.slice(1,-1)}</em> : part)
      return line.startsWith('## ') ? <h3 key={i} className="font-display text-2xl">{formatted}</h3> : <p key={i}>{formatted || '\u00a0'}</p>
    })}</div>
    {node.code && <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#07110c]"><div className="border-b border-white/10 px-4 py-2 text-xs text-lime">C · CODE EXAMPLE</div><pre className="overflow-auto p-4 text-sm leading-7 text-[#d0e8b8]"><code>{node.code}</code></pre></div>}
    {node.output && <div><Kicker>Expected output</Kicker><pre className="mt-2 overflow-auto rounded-xl bg-black/20 p-4 text-sm text-ivory">{node.output}</pre></div>}
    {image?.url && (imageFailed ? <div className="rounded-xl border border-white/15 p-6"><Icon name="tree"/><p>Diagram unavailable: {image.alt}</p></div> : <Image src={image.url} width={image.width ?? 800} height={image.height ?? 500} alt={image.alt || 'Lesson diagram'} className="h-auto w-full rounded-2xl" onError={() => setImageFailed(true)}/>)}
    {node.notes && <aside className="rounded-2xl border-l-2 border-lime bg-lime/5 p-4"><strong className="text-lime">Under the surface</strong><p className="mt-1 whitespace-pre-wrap">{node.notes}</p></aside>}
    {node.takeaways && <div><Kicker>What you'll take away</Kicker><p className="mt-2 whitespace-pre-wrap">{node.takeaways}</p></div>}
  </div>
}
