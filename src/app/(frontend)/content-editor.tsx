'use client'

import { useState } from 'react'
import { Button, Field, inputClass, type Node, idOf, descendants } from './learning-ui'

export default function ContentEditor({ node, nodes, onSave, busy }: {
  node: Node | null; nodes: Node[]; onSave: (data: Record<string, unknown>) => void; busy: boolean
}) {
  const [data, setData] = useState<Record<string, unknown>>(() => ({
    title: node?.title ?? '', description: node?.description ?? '', kind: node?.kind ?? 'lesson',
    parent: node ? idOf(node.parent) : nodes.find(n => n.kind === 'root')?.id ?? '',
    explanation: node?.explanation ?? '', code: node?.code ?? '', output: node?.output ?? '',
    notes: node?.notes ?? '', takeaways: node?.takeaways ?? '', _status: node?._status ?? 'draft',
    passingScore: node?.passingScore ?? 70, duration: node?.duration ?? 15,
    attemptLimit: node?.attemptLimit ?? 3, available: node?.available !== false, minutes: node?.minutes ?? 5,
    diagram: node ? idOf(node.diagram) : '',
  }))
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [questions, setQuestions] = useState(node?.questions ?? [])
  const update = (key: string, value: unknown) => setData(d => ({ ...d, [key]: value }))
  const blocked = new Set(node ? [String(node.id), ...descendants(nodes, node.id).map(n => String(n.id))] : [])
  const assessment = ['exercise', 'quiz', 'exam'].includes(String(data.kind))
  return <form onSubmit={e => { e.preventDefault(); onSave({ ...data, questions }) }} className="space-y-5">
    <Field required label="Content title" value={String(data.title)} onChange={v => update('title', v)}/>
    <div className="grid grid-cols-2 gap-3">
      <label className="space-y-2 text-sm text-sage"><span>Content type</span><select className={inputClass} value={String(data.kind)} onChange={e => update('kind', e.target.value)}>{['root', 'topic', 'subtopic', 'lesson', 'exercise', 'quiz', 'exam'].map(k => <option className="bg-forest" key={k}>{k}</option>)}</select></label>
      <label className="space-y-2 text-sm text-sage"><span>Parent node</span><select className={inputClass} value={String(data.parent)} onChange={e => update('parent', e.target.value)}><option className="bg-forest" value="">No parent (root only)</option>{nodes.filter(n => !blocked.has(String(n.id)) && !['exercise', 'quiz', 'exam'].includes(n.kind)).map(n => <option className="bg-forest" key={n.id} value={n.id}>{n.title}</option>)}</select></label>
    </div>
    <Field label="Description" value={String(data.description)} onChange={v => update('description', v)} multiline/>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Explanation formatting">{[['Bold', '**key concept**'], ['Italic', '*important note*'], ['Heading', '\n## Key concept\n']].map(([label, token]) => <Button key={label} secondary onClick={() => update('explanation', String(data.explanation) + token)}>{label}</Button>)}</div>
    <Field label="Lesson explanation" value={String(data.explanation)} onChange={v => update('explanation', v)} multiline/>
    <p className="text-sm text-sage">Use **bold**, *italic*, and ## headings. Code is displayed in its own formatted block.</p>
    <label className="block space-y-2 text-sm text-sage"><span>Lesson diagram (PNG, JPEG, WebP · up to 5 MB)</span><input type="file" accept="image/png,image/jpeg,image/webp" className={inputClass} disabled={uploading} onChange={async e => {
      const file = e.target.files?.[0]
      if (!file) return
      setUploading(true); setUploadError('')
      try {
        const form = new FormData(); form.set('file', file); form.set('alt', String(data.title) + ' — lesson diagram')
        const response = await fetch('/api/roots', { method: 'POST', body: form })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error)
        update('diagram', result.id)
      } catch (error) { setUploadError(error instanceof Error ? error.message : 'Upload failed.') }
      finally { setUploading(false) }
    }}/></label>
    {uploading && <p role="status" className="text-sm text-lime">Uploading diagram…</p>}
    {!!data.diagram && <p className="text-sm text-lime">✓ Diagram attached. Save the material to publish it.</p>}
    {uploadError && <p role="alert" className="text-sm text-[#ffc0ad]">{uploadError}</p>}
    <Field label="C code example" value={String(data.code)} onChange={v => update('code', v)} multiline/>
    <Field label="Expected program output" value={String(data.output)} onChange={v => update('output', v)} multiline/>
    <Field label="Important notes" value={String(data.notes)} onChange={v => update('notes', v)} multiline/>
    <Field label="Key takeaways / learning summary" value={String(data.takeaways)} onChange={v => update('takeaways', v)} multiline/>
    <Field label="Estimated learning minutes" type="number" value={String(data.minutes)} onChange={v => update('minutes', Number(v))}/>
    {assessment && <section className="space-y-4 rounded-2xl border border-lime/20 p-4">
      <h3 className="font-display text-2xl">Assessment builder</h3>
      <div className="grid grid-cols-3 gap-3">{[['passingScore', 'Pass %'], ['duration', 'Minutes'], ['attemptLimit', 'Attempts']].map(([key, label]) => <Field key={key} label={label} type="number" value={String(data[key])} onChange={v => update(key, Number(v))}/>)}</div>
      {questions.map((q, i) => <div key={i} className="space-y-3 rounded-xl bg-black/20 p-4">
        <div className="flex items-center justify-between text-sm"><strong>Question {i+1}</strong><button type="button" className="min-h-11 text-[#ffc0ad]" onClick={() => setQuestions(prev => prev.filter((_, j) => i !== j))}>Remove</button></div>
        <Field label="Question" value={q.question} onChange={v => setQuestions(prev => prev.map((item,j) => i === j ? { ...item, question: v } : item))}/>
        <label className="block text-sm text-sage">Question type<select className={`${inputClass} mt-2`} value={q.type ?? 'multiple-choice'} onChange={e => setQuestions(prev => prev.map((item,j) => i === j ? { ...item, type: e.target.value as typeof q.type } : item))}>{['multiple-choice', 'true-false', 'identification', 'code-output', 'problem-solving'].map(t => <option className="bg-forest" key={t}>{t}</option>)}</select></label>
        <Field label="Choices (one per line; leave blank for text answers)" multiline value={(q.choices ?? []).map(c => c.text).join('\n')} onChange={v => setQuestions(prev => prev.map((item,j) => i === j ? { ...item, choices: v.split('\n').map(text => ({ text })) } : item))}/>
        <Field label="Correct answer (exact text)" value={q.answer} onChange={v => setQuestions(prev => prev.map((item,j) => i === j ? { ...item, answer: v } : item))}/>
        <Field label="Answer explanation" value={q.explanation ?? ''} onChange={v => setQuestions(prev => prev.map((item,j) => i === j ? { ...item, explanation: v } : item))}/>
        <Field label="Points" type="number" value={String(q.points ?? 1)} onChange={v => setQuestions(prev => prev.map((item,j) => i === j ? { ...item, points: Number(v) } : item))}/>
      </div>)}
      <Button secondary icon="plus" onClick={() => setQuestions(prev => [...prev, { question: '', type: 'multiple-choice', answer: '', explanation: '', points: 1, choices: [] }])}>Add question</Button>
      <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={data.available === true} onChange={e => update('available', e.target.checked)}/>Available to students</label>
    </section>}
    <label className="block space-y-2 text-sm text-sage"><span>Publication</span><select className={inputClass} value={String(data._status)} onChange={e => update('_status', e.target.value)}><option className="bg-forest" value="draft">Draft — only Admins can see this</option><option className="bg-forest" value="published">Published — visible to Students</option></select></label>
    <Button type="submit" disabled={busy || uploading}>{busy ? 'Saving…' : 'Save learning material'}</Button>
  </form>
}
