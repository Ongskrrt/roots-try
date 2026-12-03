import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'
import { getLearningTree } from '@/lib/learning-tree'
import type { LearningNode } from '@/payload-types'

export async function GET() {
  const payload = await getPayloadClient()
  const user = await appAuth.currentUser()
  const admin = user?.role === 'admin'
  const nodes = admin ? (await payload.find({
    collection: 'learning-nodes', overrideAccess: false, user, depth: 0, limit: 1000, draft: true, sort: 'createdAt',
  })).docs : await getLearningTree()
  const progress = user ? (await payload.find({
    collection: 'learning-progress', overrideAccess: false, user, depth: 0, limit: 1000, sort: '-updatedAt',
  })).docs : []
  const attempts = user ? (await payload.find({
    collection: 'assessment-attempts', overrideAccess: false, user, depth: 0, limit: 1000, sort: '-createdAt',
  })).docs : []
  const students = admin ? (await payload.find({
    collection: 'users', overrideAccess: false, user, depth: 0, limit: 1000,
    where: { role: { equals: 'student' } }, select: { name: true, email: true, role: true },
  })).docs : []
  return Response.json({
    user: user ? { id: user.id, name: user.name, email: user.email, role: user.role, animations: user.animations, reminders: user.reminders } : null,
    nodes, progress, attempts, students,
  }, { headers: { 'Cache-Control': 'private, no-store' } })
}

export async function POST(request: Request) {
  // Reject cross-origin writes, including session login/logout.
  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    return Response.json({ error: 'Cross-site request rejected.' }, { status: 403 })
  }
  try {
    if (request.headers.get('content-type')?.startsWith('multipart/form-data')) {
      const user = await appAuth.currentUser()
      if (user?.role !== 'admin') return Response.json({ error: 'Admin access required.' }, { status: 403 })
      const form = await request.formData()
      const file = form.get('file')
      if (!(file instanceof File) || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
        throw new Error('Choose a PNG, JPEG, or WebP image under 5 MB.')
      }
      const payload = await getPayloadClient()
      const media = await payload.create({
        collection: 'media', user, overrideAccess: false, depth: 0,
        data: { alt: String(form.get('alt') ?? 'Learning diagram').slice(0, 200) },
        file: { data: Buffer.from(await file.arrayBuffer()), mimetype: file.type, name: file.name, size: file.size },
      })
      return Response.json({ ok: true, id: media.id })
    }
    const body = await request.json()
    const payload = await getPayloadClient()
    if (body.action === 'login' || body.action === 'register') {
      const email = String(body.email ?? '').trim().toLowerCase()
      const password = String(body.password ?? '')
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 128) {
        throw new Error('Enter a valid email and a password of 8–128 characters.')
      }
      if (body.action === 'register') {
        const name = String(body.name ?? '').trim().slice(0, 80)
        if (!name) throw new Error('Please enter your name.')
        await payload.create({ collection: 'users', overrideAccess: false, data: { name, email, password } })
      }
      await appAuth.login(email, password)
      return Response.json({ ok: true })
    }
    if (body.action === 'logout') {
      await appAuth.logout()
      return Response.json({ ok: true })
    }
    const user = await appAuth.currentUser()
    if (!user) return Response.json({ error: 'Please sign in to save your learning.' }, { status: 401 })
    if (body.action === 'preferences') {
      await payload.update({
        collection: 'users', id: user.id, overrideAccess: false, user,
        data: { animations: body.animations === true, reminders: body.reminders === true },
      })
    } else if (body.action === 'progress') {
      const node = await payload.findByID({ collection: 'learning-nodes', id: body.node, user, overrideAccess: false, depth: 0 })
      const current = await payload.find({
        collection: 'learning-progress', user, overrideAccess: false, depth: 0, limit: 1,
        where: { and: [{ node: { equals: node.id } }, { student: { equals: user.id } }] },
      })
      const status = body.completed || current.docs[0]?.status === 'completed' ? 'completed' : 'in-progress'
      if (current.docs[0]) await payload.update({
        collection: 'learning-progress', id: current.docs[0].id, user, overrideAccess: false, data: { status },
      })
      else await payload.create({ collection: 'learning-progress', user, overrideAccess: false, data: { node: node.id, student: user.id, status } })
    } else if (body.action === 'attempt') {
      const answers = Array.isArray(body.answers) ? body.answers.slice(0, 100).map((text: unknown) => ({ text: String(text).slice(0, 2000) })) : []
      const result = await payload.create({
        collection: 'assessment-attempts', user, overrideAccess: false,
        depth: 0,
        data: { node: body.node, student: user.id, answers },
      })
      return Response.json({ ok: true, result })
    } else {
      if (user.role !== 'admin') return Response.json({ error: 'Admin access required.' }, { status: 403 })
      if (body.action === 'save-node') {
        const source = body.data ?? {}
        const data: Record<string, unknown> = {}
        for (const key of ['title', 'description', 'explanation', 'code', 'output', 'notes', 'takeaways']) {
          if (typeof source[key] === 'string') data[key] = source[key].slice(0, 30000)
        }
        if (!String(data.title ?? '').trim()) throw new Error('A title is required.')
        if (!['root', 'topic', 'subtopic', 'lesson', 'exercise', 'quiz', 'exam'].includes(source.kind)) throw new Error('Invalid content type.')
        data.kind = source.kind
        data.parent = source.parent || null
        if (typeof source.diagram === 'string') data.diagram = source.diagram || null
        data._status = source._status === 'published' ? 'published' : 'draft'
        data.available = source.available !== false
        for (const key of ['minutes', 'passingScore', 'duration', 'attemptLimit']) {
          if (Number.isFinite(Number(source[key]))) data[key] = Number(source[key])
        }
        if (Array.isArray(source.questions)) data.questions = source.questions.slice(0, 100).map((q: Record<string, unknown>) => ({
          question: String(q.question ?? '').slice(0, 4000),
          type: ['multiple-choice', 'true-false', 'identification', 'code-output', 'problem-solving'].includes(String(q.type)) ? q.type : 'multiple-choice',
          answer: String(q.answer ?? '').slice(0, 2000),
          explanation: String(q.explanation ?? '').slice(0, 4000),
          points: Math.max(1, Math.min(100, Number(q.points) || 1)),
          choices: Array.isArray(q.choices) ? q.choices.slice(0, 8).map((c: { text?: unknown }) => ({ text: String(c.text ?? '').slice(0, 1000) })) : [],
        }))
        if (body.id) await payload.update({ collection: 'learning-nodes', id: body.id, data: data as Partial<LearningNode>, user, overrideAccess: false })
        else await payload.create({ collection: 'learning-nodes', data: data as unknown as LearningNode, user, overrideAccess: false })
      } else if (body.action === 'delete-node') {
        const all = (await payload.find({ collection: 'learning-nodes', user, overrideAccess: false, depth: 0, limit: 1000 })).docs
        const remove = async (id: LearningNode['id']) => {
          const node = all.find(n => n.id === id)
          if (!node || node.kind === 'root') throw new Error('The root cannot be deleted.')
          for (const child of all.filter(n => n.parent === id)) await remove(child.id)
          await payload.delete({ collection: 'learning-nodes', id, user, overrideAccess: false })
        }
        await remove(body.id)
      } else throw new Error('Unknown operation.')
    }
    return Response.json({ ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to save. Please try again.'
    return Response.json({ error: message }, { status: 400 })
  }
}
