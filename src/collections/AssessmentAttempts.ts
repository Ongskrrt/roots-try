import type { CollectionConfig } from 'payload'
import { owned } from './Users'

export const AssessmentAttempts: CollectionConfig = {
  slug: 'assessment-attempts',
  admin: { group: 'Learning community' },
  access: {
    create: ({ req }) => req.user?.collection === 'users',
    read: owned, update: () => false, delete: () => false,
  },
  hooks: {
    beforeValidate: [({ data, req }) => {
      if (data && req.user?.collection === 'users') data.student = req.user.id
      return data
    }],
    beforeChange: [async ({ data, req }) => {
      if (req.user?.collection !== 'users') throw new Error('Student sign-in required.')
      data.student = req.user.id
      const node = await req.payload.findByID({
        collection: 'learning-nodes', id: data.node, overrideAccess: true, req, depth: 0,
      })
      if (node._status !== 'published' || !node.available || !['quiz', 'exam', 'exercise'].includes(node.kind)) {
        throw new Error('This assessment is not available.')
      }
      const previous = await req.payload.count({
        collection: 'assessment-attempts', overrideAccess: true, req,
        where: { and: [{ student: { equals: req.user.id } }, { node: { equals: node.id } }] },
      })
      if (previous.totalDocs >= (node.attemptLimit ?? 3)) throw new Error('No attempts remaining.')
      const questions = node.questions ?? []
      if (!questions.length) throw new Error('This assessment has no questions yet.')
      const answers: string[] = Array.isArray(data.answers) ? data.answers.map((a: { text?: string }) => String(a.text ?? '')) : []
      let earned = 0
      let total = 0
      data.feedback = questions.map((question, i) => {
        const correct = answers[i]?.trim().toLowerCase() === question.answer?.trim().toLowerCase()
        total += question.points ?? 1
        if (correct) earned += question.points ?? 1
        return { question: question.question, correct, explanation: question.explanation ?? '', answer: question.answer }
      })
      data.score = Math.round(earned / Math.max(total, 1) * 100)
      data.passed = data.score >= (node.passingScore ?? 70)
      return data
    }],
  },
  fields: [
    { name: 'student', type: 'relationship', relationTo: 'users', required: true, index: true,
      access: { create: () => false, update: () => false } },
    { name: 'node', type: 'relationship', relationTo: 'learning-nodes', required: true, index: true },
    { name: 'answers', type: 'array', fields: [{ name: 'text', type: 'text', maxLength: 2000 }] },
    { name: 'score', type: 'number', access: { create: () => false, update: () => false } },
    { name: 'passed', type: 'checkbox', access: { create: () => false, update: () => false } },
    { name: 'feedback', type: 'json', access: { create: () => false, update: () => false } },
  ],
}
