'use client'

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import type { User } from '@/payload-types'
import {
  Button, Icon, Kicker, Tag, Modal, Field, TreeIllustration, TreeExplorer, LessonContent,
  childrenOf, descendants, idOf, isActivity, isAssessment, inputClass, cardClass,
  type Node, type ID, type Progress, type Attempt,
} from './learning-ui'
import ContentEditor from './content-editor'

type Account = Pick<User, 'id' | 'name' | 'email' | 'role' | 'animations' | 'reminders'>
type Student = Pick<User, 'id' | 'name' | 'email'>
type View = 'home' | 'tree' | 'assessments' | 'progress' | 'profile' | 'lab' | 'content' | 'students'
type Data = { user: Account | null; nodes: Node[]; progress: Progress[]; attempts: Attempt[]; students: Student[] }
type Sheet = { type: 'auth' } | { type: 'node'; node: Node } | { type: 'edit'; node: Node | null } | { type: 'delete'; node: Node } | null

async function mutate(action: string, values: Record<string, unknown> = {}) {
  const response = await fetch('/api/roots', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...values }),
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error ?? 'Unable to save your changes.')
  return result
}

export default function RootsApp({ initialNodes }: { initialNodes: Node[] }) {
  const router = useRouter()
  const [data, setData] = useState<Data>({ user: null, nodes: initialNodes, progress: [], attempts: [], students: [] })
  const [view, setView] = useState<View>('home')
  const [sheet, setSheet] = useState<Sheet>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)
  const { user, nodes, attempts, progress, students } = data
  const admin = user?.role === 'admin'
  const refresh = useCallback(async () => {
    const response = await fetch('/api/roots', { cache: 'no-store' })
    if (!response.ok) throw new Error('Unable to load your forest. Please try again.')
    setData(await response.json())
    setLoaded(true)
  }, [])
  useEffect(() => { refresh().catch(e => { setError(e.message); setLoaded(true) }) }, [refresh])
  const ownProgress = progress.filter(p => idOf(p.student) === idOf(user))
  const ownAttempts = attempts.filter(a => idOf(a.student) === idOf(user))
  const complete = (n: Node) => isAssessment(n)
    ? ownAttempts.some(a => idOf(a.node) === String(n.id) && a.passed)
    : ownProgress.some(p => idOf(p.node) === String(n.id) && p.status === 'completed')
  const done = (n: Node): boolean => {
    if (isActivity(n)) return complete(n)
    const activities = descendants(nodes, n.id).filter(isActivity)
    return activities.length > 0 && activities.every(complete)
  }
  const activities = nodes.filter(isActivity)
  const lessons = nodes.filter(n => n.kind === 'lesson')
  const topics = nodes.filter(n => n.kind === 'topic')
  const assessments = nodes.filter(isAssessment)
  const completed = activities.filter(complete)
  const strongTopics = topics.filter(topic => {
    const items = descendants(nodes, topic.id).filter(isActivity)
    return items.length > 0 && items.filter(complete).length / items.length >= .8
  })
  const needsPractice = topics.filter(topic => {
    const ids = new Set(descendants(nodes, topic.id).filter(isAssessment).filter(n => !complete(n)).map(n => String(n.id)))
    return ownAttempts.some(a => ids.has(idOf(a.node)) && !a.passed)
  })
  const percent = Math.round(completed.length / Math.max(activities.length, 1) * 100)
  const last = ownProgress.map(p => nodes.find(n => String(n.id) === idOf(p.node) && n.kind === 'lesson')).find(Boolean)
  const next = last && !complete(last) ? last : lessons.find(n => !complete(n)) ?? lessons[0]
  const nav: { id: View; label: string; icon: string }[] = admin ? [
    { id: 'home', label: 'Dashboard', icon: 'home' }, { id: 'content', label: 'Manage Content', icon: 'book' },
    { id: 'tree', label: 'Tree Manager', icon: 'tree' }, { id: 'assessments', label: 'Assessments', icon: 'code' },
    { id: 'students', label: 'Students', icon: 'user' }, { id: 'profile', label: 'Profile', icon: 'user' },
  ] : [
    { id: 'home', label: 'Home', icon: 'home' }, { id: 'tree', label: 'My Tree', icon: 'tree' },
    { id: 'assessments', label: 'Assessments', icon: 'code' }, { id: 'progress', label: 'My Progress', icon: 'chart' },
    { id: 'profile', label: 'Profile', icon: 'user' },
  ]
  async function act(action: string, values: Record<string, unknown> = {}, success = 'Saved to your account.') {
    setBusy(true); setError('')
    try {
      const result = await mutate(action, values)
      await refresh(); router.refresh()
      setMessage(success)
      return result
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); return null }
    finally { setBusy(false) }
  }
  function select(node: Node) {
    setError(''); setSheet({ type: 'node', node })
    if (user && !isAssessment(node)) act('progress', { node: node.id }, 'Your place is saved.')
  }
  function section(title: string, subtitle: string, content: ReactNode, action?: ReactNode) {
    return <section className="space-y-5"><div className="flex flex-wrap items-end justify-between gap-4"><div><h2 className="font-display text-3xl">{title}</h2><p className="mt-1 text-sm text-sage">{subtitle}</p></div>{action}</div>{content}</section>
  }
  function materialCard(node: Node, index: number) {
    const count = descendants(nodes, node.id).filter(isActivity)
    const current = count.filter(complete).length
    return <button key={node.id} onClick={() => select(node)} className={`${cardClass} group text-left transition-colors hover:border-lime/50 hover:bg-[#193021]`}>
      <div className="mb-5 flex items-center justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-lime/20 bg-lime/5 text-lime"><Icon name={isAssessment(node) ? 'code' : 'leaf'}/></span><span className="text-xs text-sage">{String(index+1).padStart(2, '0')}</span></div>
      <h3 className="font-display text-xl">{node.title}</h3><p className="mt-2 line-clamp-2 text-sm leading-6 text-sage">{node.description}</p>
      <div className="mt-5 flex items-center justify-between text-xs text-sage"><span>{count.length ? `${count.length} learning activities` : `${node.minutes ?? 5} min · ${node.kind}`}</span><span className="text-lime">{done(node) ? '✓ Complete' : count.length ? `${current}/${count.length}` : 'Open →'}</span></div>
      {count.length > 0 && <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-lime" style={{ width: `${current / count.length * 100}%` }}/></div>}
    </button>
  }

  return <div className={`min-h-dvh overflow-x-hidden bg-[radial-gradient(ellipse_at_top_right,#1c352020,transparent_50%)] ${user?.animations !== false ? 'motion-safe:animate-[grow-in_.35s_ease-out]' : ''}`}>
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[232px] flex-col border-r border-white/10 bg-[#0a1811] px-6 py-9 lg:flex">
      <Brand/><p className="mb-12 mt-3 pl-1 text-xs text-sage">A living learning tree.</p><Kicker>{admin ? 'TEACH & TEND' : 'YOUR LEARNING SPACE'}</Kicker>
      <nav aria-label="Main navigation" className="mt-5 space-y-2">{nav.map(item => <button key={item.id} onClick={() => setView(item.id)} aria-current={view === item.id ? 'page' : undefined} className={`flex min-h-12 w-full items-center gap-3 rounded-2xl px-4 text-left text-sm ${view === item.id ? 'border border-lime/15 bg-lime/10 text-lime' : 'text-sage hover:bg-white/5'}`}><Icon name={item.icon}/>{item.label}{view === item.id && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-lime"/>}</button>)}</nav>
      <div className="mt-auto space-y-5"><button onClick={() => setView('lab')} aria-current={view === 'lab' ? 'page' : undefined} className="flex min-h-12 w-full items-center gap-3 rounded-2xl border border-lime/15 px-4 text-sm text-lime"><Icon name="lab"/>Tree Lab<Icon name="arrow" className="ml-auto !h-4 !w-4"/></button><div className="border-t border-white/10 pt-5"><button className="flex min-h-11 w-full items-center gap-3 text-left" onClick={() => user ? setView('profile') : setSheet({ type: 'auth' })}><Avatar name={user?.name ?? 'Guest'}/><span><strong className="block text-sm">{user?.name ?? 'Your next chapter'}</strong><span className="text-xs capitalize text-sage">{user ? `${user.role} account` : 'Sign in to grow'}</span></span></button></div></div>
    </aside>
    <div className="lg:ml-[232px]">
      <header className="flex min-h-20 items-center justify-between gap-4 border-b border-white/10 px-5 md:px-9">
        <div className="lg:hidden"><Brand/></div><div className="hidden items-center gap-3 text-sm text-sage lg:flex"><Icon name="leaf" className="text-lime"/><span>Small steps. Lasting knowledge.</span></div>
        <div className="flex items-center gap-3"><span className="hidden text-xs text-sage sm:block">{admin ? 'ADMIN WORKSPACE' : 'GROW AT YOUR OWN PACE'}</span><button aria-label="Open Tree Lab" onClick={() => setView('lab')} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 lg:hidden"><Icon name="lab"/></button><button onClick={() => user ? setView('profile') : setSheet({ type: 'auth' })} className="min-h-11 rounded-full border border-lime/20 px-4 text-sm text-lime">{user ? user.name.split(' ')[0] : 'Sign in'}<span className="sr-only">{user ? ' profile' : ' to ROOTS'}</span></button></div>
      </header>
      <main className="mx-auto max-w-[1440px] space-y-9 px-5 pb-32 pt-8 md:px-9 md:pt-10 lg:pb-10">
        {error && <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl border border-[#e1a995]/40 bg-[#42281e] p-4 text-sm text-[#ffe1d3]">{error}<button className="min-h-11 px-2" onClick={() => setError('')} aria-label="Dismiss error"><Icon name="close"/></button></div>}
        {message && <div role="status" className="flex items-center justify-between gap-3 rounded-2xl border border-lime/20 bg-lime/5 px-4 py-1 text-sm text-lime">{message}<button className="h-11 w-11" aria-label="Dismiss notification" onClick={() => setMessage('')}><Icon name="close"/></button></div>}
        {view === 'home' && <>
          <div className="flex flex-wrap items-end justify-between gap-5"><div><Kicker>{admin ? 'TEND THE LEARNING FOREST' : `WELCOME ${user ? 'BACK, ' + user.name.split(' ')[0].toUpperCase() : 'TO YOUR NEXT CHAPTER'}`}</Kicker><h1 className="mt-3 font-display text-[40px] leading-[1.1] md:text-5xl">{admin ? 'A little care. A lot of growth.' : <>Grow your knowledge.<br/><em className="font-normal text-lime">One branch at a time.</em></>}</h1><p className="mt-4 max-w-lg text-sm leading-6 text-sage">{admin ? 'Build meaningful pathways. See every learner flourish.' : 'From your first line of code to your next big idea. Your programming journey starts at the roots.'}</p></div><Tag><span className="h-1.5 w-1.5 rounded-full bg-lime"/>{topics.length} connected pathways</Tag></div>
          {admin ? <>
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{[['Registered students', students.length, 'user'], ['Main topics', topics.length, 'tree'], ['Published lessons', lessons.filter(n => n._status === 'published').length, 'book'], ['Exercises & exams', assessments.length, 'code']].map(([label, value, icon]) => <Stat key={String(label)} label={String(label)} value={String(value)} icon={String(icon)}/>)}</div>
            {section('Your learning forest', 'Every material has a place in the tree.', <div className={cardClass}><TreeIllustration nodes={nodes} onSelect={select} done={done}/></div>, <Button icon="plus" onClick={() => setSheet({ type: 'edit', node: null })}>Create content</Button>)}
            {section('Recent learning activity', 'Live activity from registered students.', <ActivityList progress={progress} attempts={attempts} nodes={nodes} students={students}/>)}
            {section('Recently added materials', 'The newest additions to your curriculum.', <ContentList nodes={nodes.filter(isActivity).slice(-4).reverse()} admin onOpen={select} onEdit={n => setSheet({ type: 'edit', node: n })} done={done}/>)}
          </> : <div className="grid min-w-0 gap-5 xl:grid-cols-[1.55fr_1fr]">
            <section className="relative min-w-0 overflow-hidden rounded-[28px] border border-lime/25 bg-[radial-gradient(ellipse_at_center,#27442b_0%,#11251b_65%)] p-5 md:p-7">
              <div className="flex items-start justify-between gap-3"><div><Kicker>YOUR LIVING LEARNING TREE</Kicker><h2 className="mt-2 font-display text-2xl">Rooted in possibility.</h2></div><button aria-label="Explore the learning tree" onClick={() => setView('tree')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-lime/20 text-lime"><Icon name="arrow"/></button></div>
              <div className="my-3"><TreeIllustration nodes={nodes} onSelect={select} done={done}/></div>
              <div className="flex justify-between gap-3 text-sm"><span className="text-sage">{completed.length} of {activities.length} activities complete</span><strong className="text-lime">{percent}% grown</strong></div><div className="mb-5 mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-lime" style={{ width: `${percent}%` }}/></div>
              <div className="flex flex-wrap gap-3"><Button onClick={() => setView('tree')} icon="tree">Explore my tree</Button><Button secondary onClick={() => setView('lab')} icon="lab">Under the soil</Button></div>
            </section>
            <div className="flex min-w-0 flex-col gap-5">
              <section className={`${cardClass} flex-1`}><div className="flex justify-between"><Kicker>{last ? 'PICK UP WHERE YOU LEFT OFF' : 'PLANT YOUR FIRST SEED'}</Kicker><Icon name="book" className="text-lime"/></div><h2 className="mb-3 mt-7 font-display text-3xl">{next?.title ?? 'Your journey is taking root'}</h2><p className="text-sm leading-7 text-sage">{next?.description ?? 'Your instructor is preparing the first lessons. Check back soon.'}</p><div className="mb-6 mt-6 flex gap-3 text-xs text-sage"><span className="flex items-center gap-1.5"><Icon name="clock" className="!h-4 !w-4"/>{next?.minutes ?? 5} min</span><span>•</span><span>Beginner friendly</span></div><Button disabled={!next} onClick={() => next && select(next)} icon="arrow">{last ? 'Continue learning' : 'Start learning'}</Button></section>
              <div className="grid grid-cols-2 gap-3"><Stat label="Lessons completed" value={String(lessons.filter(complete).length)} icon="leaf"/><Stat label="Assessments passed" value={String(assessments.filter(complete).length)} icon="award"/></div>
              <div className="flex gap-3 rounded-2xl border border-white/10 bg-white/[.025] p-4"><Icon name="leaf" className="mt-1 text-lime"/><p className="text-sm leading-6 text-sage">A strong foundation grows with every small step. <span className="text-ivory">There's no rush to reach the canopy.</span></p></div>
            </div>
          </div>}
          {section('Choose a pathway', 'Eight ways to begin. A whole forest to discover.', <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{topics.map(materialCard)}</div>, <button onClick={() => setView('tree')} className="flex min-h-11 items-center gap-2 text-sm text-lime">View learning tree<Icon name="arrow"/></button>)}
          {!topics.length && <Empty title="The forest is ready to grow." text="Published topics will appear here when your instructor adds them."/>}
        </>}
        {view === 'tree' && <>
          <PageHeading kicker="EVERYTHING IS CONNECTED" title={admin ? 'Tree Manager' : 'My learning tree'} text="Follow your curiosity. Every branch is a new possibility." action={admin && <Button icon="plus" onClick={() => setSheet({ type: 'edit', node: null })}>Grow a branch</Button>}/>
          <TreeExplorer nodes={nodes} onSelect={select} done={done}/>
        </>}
        {(view === 'content' || view === 'assessments') && <>
          <PageHeading kicker={admin ? 'BUILD THE CURRICULUM' : 'PUT YOUR ROOTS TO THE TEST'} title={view === 'content' ? 'Manage Content' : 'Practice & assessments'} text={admin ? 'Create, refine, and publish connected learning materials.' : 'Turn understanding into confidence with a little practice.'} action={admin && <Button icon="plus" onClick={() => setSheet({ type: 'edit', node: null })}>Create material</Button>}/>
          <ContentList nodes={view === 'content' ? nodes.filter(n => n.kind !== 'root') : assessments} admin={!!admin} onOpen={select} onEdit={n => setSheet({ type: 'edit', node: n })} done={done}/>
        </>}
        {view === 'progress' && <>
          <PageHeading kicker="LOOK HOW FAR YOU'VE GROWN" title="My learning summary" text="A reflection of your real learning, one completed lesson at a time."/>
          {!user ? <Empty title="Your story starts here." text="Sign in to save your learning across visits and devices." action={<Button onClick={() => setSheet({ type: 'auth' })}>Sign in or create account</Button>}/> : <>
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{[['Overall growth', `${percent}%`, 'tree'], ['Lessons completed', String(lessons.filter(complete).length), 'book'], ['Exercises completed', String(assessments.filter(n => n.kind === 'exercise' && complete(n)).length), 'code'], ['Assessments taken', String(ownAttempts.length), 'award']].map(([label, value, icon]) => <Stat key={label} label={label} value={value} icon={icon}/>)}</div>
            {section('Pathway progress', `${topics.filter(done).length} topics completed. Keep tending your forest.`, <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{topics.map(materialCard)}</div>)}
            {section('What you’ve learned', 'Revisit the key concepts from your completed lessons.', <div className="space-y-3">{lessons.filter(complete).map(n => <button key={n.id} onClick={() => select(n)} className={`${cardClass} block w-full text-left`}><Tag>✓ Lesson completed</Tag><h3 className="mt-3 font-display text-xl">{n.title}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-sage">{n.takeaways || n.description}</p></button>)}{!lessons.some(complete) && <Empty title="Every expert was a beginner." text="Complete your first lesson to start your personal learning summary."/>}</div>)}
            {section('Assessment results', 'Scores are calculated from your submitted answers.', <Results attempts={ownAttempts} nodes={nodes}/>)}
            <div className="grid gap-5 md:grid-cols-2">{[['Strong roots', strongTopics, 'Complete at least 80% of a pathway to see it here.'], ['Room to grow', needsPractice, 'Topics with an assessment that needs improvement appear here.']].map(([title, items, empty]) => <section key={String(title)} className={cardClass}><h2 className="font-display text-2xl">{String(title)}</h2><div className="mt-4 space-y-3">{(items as Node[]).map(n => <button key={n.id} onClick={() => select(n)} className="flex min-h-11 w-full items-center justify-between text-left text-sm text-lime">{n.title}<Icon name="arrow"/></button>)}{!(items as Node[]).length && <p className="text-sm leading-7 text-sage">{String(empty)}</p>}</div></section>)}</div>
            {section('Recently studied', 'Return to the learning materials you opened most recently.', <div className="space-y-2">{ownProgress.slice(0,6).map(p => { const node = nodes.find(n => String(n.id) === idOf(p.node)); return node ? <button key={p.id} onClick={() => select(node)} className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-white/10 p-4 text-left text-sm">{node.title}<Tag>{p.status === 'completed' ? '✓ Completed' : 'In progress'}</Tag></button> : null })}{!ownProgress.length && <p className="text-sm text-sage">Open a lesson to begin your learning history.</p>}</div>)}
          </>}
        </>}
        {view === 'students' && admin && <>
          <PageHeading kicker="NURTURE EVERY LEARNER" title="Student growth" text="Progress and results update automatically as students learn."/>
          {students.length ? <div className="space-y-4">{students.map(s => {
            const completedLessons = lessons.filter(n => progress.some(p => idOf(p.student) === String(s.id) && idOf(p.node) === String(n.id) && p.status === 'completed'))
            const results = attempts.filter(a => idOf(a.student) === String(s.id))
            return <details key={s.id} className={cardClass}><summary className="min-h-11 cursor-pointer text-sm"><strong>{s.name}</strong><span className="ml-3 text-sage">{completedLessons.length}/{lessons.length} lessons · {results.length} attempts</span></summary><p className="my-3 text-sm text-sage">{s.email}</p><Results attempts={results} nodes={nodes}/><p className="mt-4 text-sm text-sage">Unfinished lessons: {lessons.filter(n => !completedLessons.includes(n)).map(n => n.title).join(', ') || 'All lessons complete.'}</p></details>
          })}</div> : <Empty title="Room for new growth." text="Student accounts will appear here as they register."/>}
        </>}
        {view === 'lab' && <TreeLab nodes={nodes} done={done} onSelect={select} admin={!!admin} onAdd={() => setSheet({ type: 'edit', node: null })}/>}
        {view === 'profile' && <>
          <PageHeading kicker="THE PERSON BEHIND THE PROGRESS" title="Your little corner" text="Make yourself at home in the forest."/>
          {user ? <div className="grid gap-5 md:grid-cols-2"><section className={`${cardClass} space-y-6`}><div className="flex items-center gap-4"><Avatar name={user.name}/><div><h2 className="font-display text-2xl">{user.name}</h2><p className="mt-1 text-sm text-sage">{user.email}</p></div></div><Tag>{admin ? 'Admin account' : 'Student account'}</Tag><p className="text-sm leading-7 text-sage">Your lessons and assessment results are saved securely to your ROOTS account.</p><Button secondary icon="logout" disabled={busy} onClick={async () => { if (await act('logout', {}, 'Signed out. Your learning is safely saved.')) setView('home') }}>Sign out</Button>{admin && <a href="/admin" className="flex min-h-11 items-center text-sm text-lime">Open CMS editor →</a>}</section><section className={`${cardClass} space-y-6`}><Kicker>PREFERENCES</Kicker>{[['animations', 'Growth animations', 'Gentle motion as your forest grows.'], ['reminders', 'In-app learning reminder', 'Show a gentle nudge on your dashboard.']].map(([key, title, description]) => <div key={key} className="flex items-center justify-between gap-4"><div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-sm text-sage">{description}</p></div><button aria-label={title} aria-pressed={!!user[key as 'animations' | 'reminders']} disabled={busy} onClick={() => act('preferences', { animations: user.animations, reminders: user.reminders, [key]: !user[key as 'animations' | 'reminders'] })} className={`flex min-h-11 w-16 shrink-0 items-center rounded-full px-2 ${user[key as 'animations' | 'reminders'] ? 'justify-end bg-lime' : 'justify-start bg-stone-600'}`}><span className="h-6 w-6 rounded-full bg-forest"/></button></div>)}<div className="border-t border-white/10 pt-5 text-sm text-sage">Appearance <span className="float-right text-lime">Deep forest</span></div></section></div> : <Empty title="Put down some roots." text="Create your Student account to keep your learning journey with you." action={<Button onClick={() => setSheet({ type: 'auth' })}>Sign in or create account</Button>}/>}
          <blockquote className="rounded-3xl border border-white/10 p-8 text-center"><Icon name="leaf" className="mx-auto text-lime"/><p className="mx-auto my-4 max-w-xl font-display text-2xl leading-relaxed">“The best time to plant a tree was twenty years ago. The second best time is now.”</p><Kicker>AN OLD PROVERB</Kicker></blockquote>
        </>}
        {user?.reminders && view === 'home' && <p className="flex items-center gap-3 rounded-2xl bg-lime/5 p-4 text-sm text-lime"><Icon name="bell"/>A mindful nudge: make a little room for learning today.</p>}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-sage"><span>ROOTS · A living learning tree</span><span>Built on curiosity. Grown with practice.</span></footer>
      </main>
      <nav aria-label="Mobile navigation" className={`fixed inset-x-0 bottom-0 z-30 grid border-t border-white/10 bg-[#0a1811]/95 px-1 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-lg lg:hidden ${admin ? 'grid-cols-6' : 'grid-cols-5'}`}>{nav.map(item => <button key={item.id} aria-label={item.label} aria-current={view === item.id ? 'page' : undefined} onClick={() => setView(item.id)} className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl ${view === item.id ? 'text-lime' : 'text-sage'}`}><Icon name={item.icon}/><span className="max-w-full truncate px-1 text-xs">{item.label === 'Manage Content' ? 'Content' : item.label === 'Tree Manager' ? 'Tree' : item.label === 'Assessments' ? 'Practice' : item.label === 'My Progress' ? 'Progress' : item.label}</span></button>)}</nav>
    </div>
    {sheet && <Modal key={sheet.type === 'node' || sheet.type === 'edit' ? `${sheet.type}-${sheet.node?.id ?? 'new'}` : sheet.type} title={sheet.type === 'auth' ? 'Let your learning take root.' : sheet.type === 'edit' ? sheet.node ? 'Refine this branch' : 'Grow a new branch' : sheet.type === 'delete' ? 'Remove this branch?' : sheet.node.title} onClose={() => { setSheet(null); setError('') }}>
      {error && <p role="alert" className="mb-5 rounded-xl bg-[#42281e] p-4 text-sm text-[#ffe1d3]">{error}</p>}
      {sheet.type === 'auth' && <AuthForm busy={busy} onSubmit={async (action, fields) => { if (await act(action, fields, 'Welcome to your learning forest.')) setSheet(null) }}/>}
      {sheet.type === 'edit' && <ContentEditor node={sheet.node} nodes={nodes} busy={busy} onSave={async fields => { if (await act('save-node', { id: sheet.node?.id, data: fields }, 'Learning material saved. The tree is up to date.')) setSheet(null) }}/>}
      {sheet.type === 'delete' && <div className="space-y-5"><p className="text-sm leading-7 text-sage">This permanently deletes “{sheet.node.title}” and {descendants(nodes, sheet.node.id).length} connected descendants. This cannot be undone.</p><Button disabled={busy} onClick={async () => { if (await act('delete-node', { id: sheet.node.id }, 'Branch and descendants removed.')) setSheet(null) }}>Confirm deletion</Button><Button secondary onClick={() => setSheet(null)}>Keep branch</Button></div>}
      {sheet.type === 'node' && <>
        <div className="mb-6 flex flex-wrap gap-2"><Tag>{sheet.node.kind}</Tag><Tag>{done(sheet.node) ? '✓ Completed' : ownProgress.some(p => idOf(p.node) === String(sheet.node.id)) ? 'In progress' : 'Not started'}</Tag>{admin && <Tag>{sheet.node._status}</Tag>}</div>
        {isAssessment(sheet.node) ? <Assessment node={sheet.node} attempts={ownAttempts.filter(a => idOf(a.node) === String(sheet.node.id))} signedIn={!!user} busy={busy} onSignIn={() => setSheet({ type: 'auth' })} onSubmit={answers => act('attempt', { node: sheet.node.id, answers }, 'Assessment graded and saved.').then(r => r?.result ?? null)}/> : isActivity(sheet.node) ? <>
          <LessonContent node={sheet.node}/><div className="my-7 flex flex-wrap gap-3"><Button disabled={busy || complete(sheet.node)} icon="check" onClick={async () => { if (!user) { setSheet({ type: 'auth' }); return } if (await act('progress', { node: sheet.node.id, completed: true }, 'Lesson completed. A little more growth.')) setSheet(null) }}>{complete(sheet.node) ? 'Completed' : user ? 'Mark as completed' : 'Sign in to save completion'}</Button></div>
          <div className="flex justify-between gap-3">{['Previous lesson', 'Next lesson'].map((label, i) => { const index = lessons.findIndex(n => n.id === sheet.node.id) + (i ? 1 : -1); return <Button key={label} secondary disabled={!lessons[index]} onClick={() => select(lessons[index])}>{label}</Button> })}</div>
          {section('Keep practicing', 'Related activities in this pathway.', <div className="space-y-2">{assessments.filter(n => idOf(n.parent) === idOf(sheet.node.parent) || idOf(n.parent) === String(sheet.node.id)).map(n => <button className="min-h-11 text-sm text-lime" key={n.id} onClick={() => select(n)}>{n.title} →</button>)}</div>)}
        </> : <div className="space-y-5"><p className="text-sm leading-7 text-sage">{sheet.node.description}</p><div className="grid grid-cols-3 gap-2">{[['Lessons', descendants(nodes, sheet.node.id).filter(n => n.kind === 'lesson').length], ['Completed', descendants(nodes, sheet.node.id).filter(n => isActivity(n) && complete(n)).length], ['Assessments', descendants(nodes, sheet.node.id).filter(isAssessment).length]].map(([label,value]) => <Stat key={label} label={String(label)} value={String(value)} icon="leaf"/>)}</div>{childrenOf(nodes, sheet.node.id).map(n => <button key={n.id} onClick={() => select(n)} className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-white/10 p-4 text-left text-sm"><span>{n.title}<span className="mt-1 block text-xs capitalize text-sage">{n.kind}{done(n) ? ' · ✓ Completed' : ''}</span></span><Icon name="chevron"/></button>)}<Button icon="arrow" onClick={() => { const child = descendants(nodes, sheet.node.id).find(n => isActivity(n) && !complete(n)); if (child) select(child) }} disabled={!descendants(nodes, sheet.node.id).some(n => isActivity(n) && !complete(n))}>Continue learning</Button></div>}
        {admin && <div className="mt-7 flex flex-wrap gap-3 border-t border-white/10 pt-5"><Button secondary onClick={() => setSheet({ type: 'edit', node: sheet.node })}>Edit / move / publish</Button>{sheet.node.kind !== 'root' && <button className="min-h-11 px-3 text-sm text-[#ffc0ad]" onClick={() => setSheet({ type: 'delete', node: sheet.node })}>Delete subtree</button>}</div>}
      </>}
    </Modal>}
    {!loaded && <span className="sr-only" role="status">Loading account…</span>}
  </div>
}

function Brand() { return <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full border border-lime/40 text-lime"><Icon name="tree" className="!h-6 !w-6"/></span><span className="text-xl font-semibold tracking-[.24em]">ROOTS</span></div> }
function Avatar({ name }: { name: string }) { return <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-lime/30 bg-[#28442c] font-display text-lg text-lime">{name.split(' ').map(n => n[0]).slice(0,2).join('')}</span> }
function PageHeading({ kicker, title, text, action }: { kicker: string; title: string; text: string; action?: ReactNode }) { return <div className="flex flex-wrap items-end justify-between gap-5"><div><Kicker>{kicker}</Kicker><h1 className="mt-3 font-display text-4xl md:text-5xl">{title}</h1><p className="mt-3 text-sm leading-7 text-sage">{text}</p></div>{action}</div> }
function Stat({ label, value, icon }: { label: string; value: string; icon: string }) { return <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[.025] p-4"><Icon name={icon} className="mb-4 text-lime"/><strong className="block font-display text-3xl">{value}</strong><span className="mt-1 block text-sm leading-5 text-sage">{label}</span></div> }
function Empty({ title, text, action }: { title: string; text: string; action?: ReactNode }) { return <div className={`${cardClass} py-12 text-center`}><Icon name="leaf" className="mx-auto mb-4 !h-8 !w-8 text-lime"/><h3 className="font-display text-2xl">{title}</h3><p className="mx-auto mb-5 mt-3 max-w-sm text-sm leading-7 text-sage">{text}</p>{action}</div> }

function AuthForm({ onSubmit, busy }: { onSubmit: (action: string, fields: Record<string, unknown>) => void; busy: boolean }) {
  const [register, setRegister] = useState(false)
  const [name, setName] = useState(''), [email, setEmail] = useState(''), [password, setPassword] = useState('')
  return <form className="space-y-5" onSubmit={e => { e.preventDefault(); onSubmit(register ? 'register' : 'login', { name, email, password }) }}>
    <p className="text-sm leading-7 text-sage">{register ? 'Start your Student journey. Your learning is saved to your account.' : 'Welcome back. Your forest is right where you left it.'}</p>
    {register && <Field required label="Your name" value={name} onChange={setName}/>}<Field required type="email" label="Email address" value={email} onChange={setEmail}/><Field required type="password" label="Password (at least 8 characters)" value={password} onChange={setPassword}/>
    <Button type="submit" disabled={busy}>{busy ? 'Just a moment…' : register ? 'Create Student account' : 'Sign in'}</Button>
    <button type="button" className="block min-h-11 text-sm text-lime" onClick={() => setRegister(!register)}>{register ? 'Already growing with us? Sign in' : 'New to the forest? Create an account'}</button>
    <p className="border-t border-white/10 pt-4 text-xs leading-6 text-sage">Student and Admin accounts use this sign-in. Admin access is assigned by a trusted CMS editor, never through public registration.</p>
  </form>
}

function ContentList({ nodes, admin, onOpen, onEdit, done }: { nodes: Node[]; admin: boolean; onOpen: (n: Node) => void; onEdit: (n: Node) => void; done: (n: Node) => boolean }) {
  const [search, setSearch] = useState(''), [filter, setFilter] = useState('all')
  const filtered = nodes.filter(n => n.title.toLowerCase().includes(search.toLowerCase()) && (filter === 'all' || n.kind === filter))
  return <div className="space-y-5"><div className="flex flex-wrap gap-3"><input aria-label="Search learning materials" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search learning materials…" className={`${inputClass} min-w-0 flex-1`}/><select aria-label="Filter content type" className={`${inputClass} !w-auto`} value={filter} onChange={e => setFilter(e.target.value)}>{['all', ...new Set(nodes.map(n => n.kind))].map(k => <option className="bg-forest" key={k}>{k}</option>)}</select></div><p className="text-sm text-sage">{filtered.length} materials</p><div className="space-y-3">{filtered.map(n => <div key={n.id} className={`${cardClass} flex items-center gap-4 !rounded-2xl !p-4`}><span className="hidden rounded-xl bg-lime/5 p-3 text-lime sm:block"><Icon name={isAssessment(n) ? 'code' : 'book'}/></span><button className="min-h-11 min-w-0 flex-1 text-left" onClick={() => onOpen(n)}><strong className="block text-sm">{n.title}</strong><span className="mt-2 block text-xs capitalize text-sage">{n.kind} · {n.minutes ?? 5} min{done(n) ? ' · ✓ Completed' : ''}{admin ? ` · ${n._status}` : n.available === false ? ' · Locked' : ''}</span></button>{admin ? <Button secondary onClick={() => onEdit(n)}>Edit</Button> : <button aria-label={`Open ${n.title}`} className="flex h-11 w-11 items-center justify-center text-lime" onClick={() => onOpen(n)}><Icon name="arrow"/></button>}</div>)}{!filtered.length && <Empty title="Nothing here just yet." text="Try another filter, or check back as new learning materials grow."/>}</div></div>
}

function Results({ attempts, nodes }: { attempts: Attempt[]; nodes: Node[] }) {
  return <div className="space-y-3">{attempts.map(a => <details className="rounded-2xl border border-white/10 p-4" key={a.id}><summary className="min-h-11 cursor-pointer text-sm"><strong>{nodes.find(n => String(n.id) === idOf(a.node))?.title ?? 'Archived assessment'}</strong><span className="ml-3 text-lime">{a.score}% · {a.passed ? 'Passed' : 'Needs improvement'}</span><span className="mt-1 block text-xs text-sage">{new Date(a.createdAt).toLocaleDateString()}</span></summary><Feedback value={a.feedback}/></details>)}{!attempts.length && <p className="rounded-2xl border border-white/10 p-5 text-sm text-sage">No assessment attempts yet. Your results will grow here.</p>}</div>
}
function Feedback({ value }: { value: Attempt['feedback'] }) {
  const rows = Array.isArray(value) ? value : []
  return <div className="mt-4 space-y-4">{rows.map((v, i) => { const row: Record<string, unknown> = v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {}; return <div key={i} className="text-sm leading-7"><strong className="text-ivory">{row.correct ? '✓' : '○'} {String(row.question ?? '')}</strong><p className="text-sage">Answer: {String(row.answer ?? '')}. {String(row.explanation ?? '')}</p></div> })}</div>
}
function ActivityList({ progress, attempts, nodes, students }: { progress: Progress[]; attempts: Attempt[]; nodes: Node[]; students: Student[] }) {
  const events = [...progress.map(p => ({ key: `p${p.id}`, student: idOf(p.student), node: idOf(p.node), text: p.status === 'completed' ? 'Completed a lesson' : 'Started learning', time: p.updatedAt })), ...attempts.map(a => ({ key: `a${a.id}`, student: idOf(a.student), node: idOf(a.node), text: `Assessment · ${a.score}%`, time: a.createdAt }))].sort((a,b) => b.time.localeCompare(a.time)).slice(0,8)
  return <div className={cardClass}>{events.map(e => <div key={e.key} className="flex gap-3 border-b border-white/10 py-4 last:border-0"><Icon name="leaf" className="text-lime"/><div><p className="text-sm">{students.find(s => String(s.id) === e.student)?.name ?? 'Learner'} · {e.text}</p><p className="mt-1 text-sm text-sage">{nodes.find(n => String(n.id) === e.node)?.title ?? 'Archived material'}</p><p className="mt-2 text-xs text-sage">{new Date(e.time).toLocaleString()}</p></div></div>)}{!events.length && <p className="text-sm text-sage">No student activity yet. Real learning events will appear here.</p>}</div>
}

function Assessment({ node, attempts, signedIn, busy, onSignIn, onSubmit }: { node: Node; attempts: Attempt[]; signedIn: boolean; busy: boolean; onSignIn: () => void; onSubmit: (answers: string[]) => Promise<Attempt | null> }) {
  const [answers, setAnswers] = useState<string[]>([])
  const [started, setStarted] = useState(false)
  const [remaining, setRemaining] = useState((node.duration ?? 15) * 60)
  const [result, setResult] = useState<Attempt | null>(null)
  const questions = node.questions ?? []
  useEffect(() => {
    if (!started || result) return
    const timer = setInterval(() => setRemaining(t => Math.max(0, t - 1)), 1000)
    return () => clearInterval(timer)
  }, [started, result])
  const submit = async () => { const graded = await onSubmit(answers); if (graded) { setResult(graded); setStarted(false) } }
  useEffect(() => { if (started && remaining === 0 && !busy) { setStarted(false); void submit() } }, [remaining, started, busy])
  if (result) return <div><Tag>{result.passed ? '✓ Passed' : 'Needs improvement'}</Tag><p className="my-5 font-display text-5xl text-lime">{result.score}%</p><p className="text-sm text-sage">Your result is saved. Review the explanations below.</p><Feedback value={result.feedback}/></div>
  return <div className="space-y-5"><p className="text-sm leading-7 text-sage">{node.description}</p><div className="flex flex-wrap gap-2"><Tag>{questions.length} questions</Tag><Tag>Pass: {node.passingScore ?? 70}%</Tag><Tag>{attempts.length}/{node.attemptLimit ?? 3} attempts</Tag><Tag>{node.duration ?? 15} min</Tag></div>
    {!started ? <>{!signedIn ? <Button onClick={onSignIn}>Sign in to take assessment</Button> : <Button disabled={!node.available || !questions.length || attempts.length >= (node.attemptLimit ?? 3)} onClick={() => setStarted(true)}>{!node.available ? 'Locked · not available' : attempts.length >= (node.attemptLimit ?? 3) ? 'Attempt limit reached' : 'Begin assessment'}</Button>}<Results attempts={attempts} nodes={[node]}/></> : <form onSubmit={e => { e.preventDefault(); void submit() }} className="space-y-6"><p className="sticky top-0 rounded-xl bg-forest p-3 text-sm text-lime" role="timer">Time remaining: {Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</p>{questions.map((q,i) => <fieldset key={q.id ?? i} className="space-y-3 rounded-2xl border border-white/10 p-4"><legend className="px-2 text-sm font-semibold">{i+1}. {q.question} ({q.points ?? 1} pt)</legend>{(q.choices ?? []).length ? q.choices!.map((choice,j) => <label key={j} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm ${answers[i] === choice.text ? 'border-lime bg-lime/10' : 'border-white/10'}`}><input type="radio" name={`q${i}`} value={choice.text} checked={answers[i] === choice.text} onChange={() => setAnswers(prev => { const next = [...prev]; next[i] = choice.text; return next })}/>{choice.text}</label>) : <Field label="Your answer" value={answers[i] ?? ''} onChange={value => setAnswers(prev => { const next = [...prev]; next[i] = value; return next })}/>}</fieldset>)}<Button type="submit" disabled={busy}>{busy ? 'Grading…' : 'Submit answers'}</Button><p className="text-xs leading-6 text-sage">Text responses are matched to the instructor’s expected answer, ignoring case and surrounding spaces.</p></form>}
  </div>
}

function TreeLab({ nodes, done, onSelect, admin, onAdd }: { nodes: Node[]; done: (n: Node) => boolean; onSelect: (n: Node) => void; admin: boolean; onAdd: () => void }) {
  const [mode, setMode] = useState<'bfs' | 'dfs'>('bfs'), [step, setStep] = useState(-1), [playing, setPlaying] = useState(false)
  const trace = useMemo(() => {
    const root = nodes.find(n => n.kind === 'root')
    if (!root) return []
    const pending = [root], visited = new Set<ID>(), result: { node: Node; pending: Node[]; depth: number }[] = []
    const depths = new Map<ID, number>([[root.id, 0]])
    while (pending.length) {
      const node = mode === 'bfs' ? pending.shift()! : pending.pop()!
      if (visited.has(node.id)) continue
      visited.add(node.id)
      const kids = childrenOf(nodes, node.id)
      kids.forEach(n => depths.set(n.id, (depths.get(node.id) ?? 0) + 1))
      pending.push(...(mode === 'dfs' ? [...kids].reverse() : kids))
      result.push({ node, pending: [...pending], depth: depths.get(node.id) ?? 0 })
    }
    return result
  }, [nodes, mode])
  useEffect(() => { if (!playing) return; const timer = setInterval(() => setStep(s => { if (s >= trace.length - 2) setPlaying(false); return Math.min(s+1, trace.length-1) }), 650); return () => clearInterval(timer) }, [playing, trace.length])
  const active = trace[step]
  const height = Math.max(0, ...trace.map(t => t.depth))
  return <div className="space-y-7"><PageHeading kicker="UNDER THE SOIL" title="Tree Lab" text="Discover the data structure that connects your learning." action={admin && <Button icon="plus" onClick={onAdd}>Insert node</Button>}/>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">{[['Total nodes', nodes.length], ['Main topics', nodes.filter(n => n.kind === 'topic').length], ['Subtopics', nodes.filter(n => n.kind === 'subtopic').length], ['Leaf nodes', nodes.filter(n => !childrenOf(nodes,n.id).length).length], ['Depth / height', height], ['Selected children', active ? childrenOf(nodes,active.node.id).length : 0]].map(([label,value]) => <Stat key={label} label={String(label)} value={String(value)} icon="tree"/>)}</div>
    <section className={`${cardClass} space-y-5`}><div role="tablist" aria-label="Traversal algorithm" className="flex gap-2">{(['bfs','dfs'] as const).map(v => <button role="tab" aria-selected={mode === v} key={v} onClick={() => { setMode(v); setPlaying(false); setStep(-1) }} className={`min-h-11 rounded-full px-6 text-sm font-bold ${mode === v ? 'bg-lime text-forest' : 'border border-white/15 text-sage'}`}>{v.toUpperCase()}</button>)}</div><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-2xl">{mode === 'bfs' ? 'Explore level by level.' : 'Follow each branch deeply.'}</h2><Tag>{mode === 'bfs' ? 'FIFO · Queue' : 'LIFO · Stack'}</Tag></div><p className="text-sm leading-7 text-sage">{mode === 'bfs' ? 'Breadth-first search visits each level before moving deeper. Nodes enter the back of a queue and leave from the front.' : 'Iterative depth-first search explores one branch before backtracking. Nodes are pushed onto a stack and popped from the top.'}</p><div className="flex flex-wrap gap-3"><Button disabled={!trace.length} onClick={() => { if (playing) setPlaying(false); else { if (step >= trace.length-1) setStep(-1); setPlaying(true) } }}>{playing ? 'Pause' : step >= trace.length-1 ? 'Replay' : 'Run traversal'}</Button><Button secondary disabled={playing || step >= trace.length-1} onClick={() => setStep(s => Math.min(s+1,trace.length-1))}>Step forward</Button><Button secondary onClick={() => { setPlaying(false); setStep(-1) }}>Reset</Button></div>
      <Kicker>VISIT SEQUENCE · {Math.max(0,step+1)}/{trace.length}</Kicker><div className="flex gap-2 overflow-x-auto pb-3">{trace.map((item,i) => <button aria-label={`Visit ${i+1}: ${item.node.title}`} key={item.node.id} onClick={() => { setPlaying(false); setStep(i) }} className={`min-h-11 shrink-0 rounded-xl border px-3 text-sm ${i <= step ? 'border-lime bg-lime text-forest' : 'border-white/15 text-sage'}`}>{i+1}. {item.node.title}</button>)}</div>
      <div className="rounded-2xl bg-black/20 p-4"><Kicker>CURRENT {mode === 'bfs' ? 'QUEUE · FRONT → BACK' : 'STACK · BOTTOM → TOP'}</Kicker><p className="mt-3 text-sm leading-7 text-sage">{active ? active.pending.map(n => n.title).join(' → ') || 'Empty — traversal complete.' : 'Ready. Run or step through the tree.'}</p></div>
    </section><TreeExplorer nodes={nodes} onSelect={onSelect} done={done} highlighted={active ? trace.slice(0,step+1).map(t => String(t.node.id)) : []}/><details className={cardClass}><summary className="min-h-11 cursor-pointer text-sm font-semibold">How do root, parent, child, and leaf nodes connect?</summary><p className="text-sm leading-7 text-sage">The root begins the tree. Every other node has one parent; a parent may have many children. A node with no children is a leaf. A subtree contains a node and all of its descendants. Depth counts edges from the root; height is the maximum depth. Insertion and cycle-safe moves preserve these relationships. Admins can open a node to edit, move, or delete its subtree.</p></details>
  </div>
}
