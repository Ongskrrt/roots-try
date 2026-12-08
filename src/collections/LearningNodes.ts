import type { CollectionConfig } from 'payload'
import { revalidateTag } from 'next/cache'
import { staff } from './Users'

// revalidateTag only works inside a Next.js request; scripts (e.g. `pnpm seed`) have no such context.
const invalidate = () => { try { revalidateTag('learning-tree', { expire: 0 }) } catch {} }
const relationID = (value: unknown): string | number | null =>
  typeof value === 'object' && value !== null && 'id' in value
    ? relationID(value.id) : typeof value === 'string' || typeof value === 'number' ? value : null

export const LearningNodes: CollectionConfig = {
  slug: 'learning-nodes',
  admin: { useAsTitle: 'title', group: 'Curriculum', defaultColumns: ['title', 'kind', 'parent', '_status'] },
  versions: { drafts: true },
  access: {
    create: staff, update: staff, delete: staff,
    read: ({ req }) => staff({ req }) === true ? true : { _status: { equals: 'published' } },
  },
  hooks: {
    beforeChange: [async ({ data, originalDoc, req }) => {
      const kind = data.kind ?? originalDoc?.kind
      const parent = relationID(data.parent === undefined ? originalDoc?.parent : data.parent)
      if (kind === 'root') {
        if (parent) throw new Error('The root cannot have a parent.')
        const roots = await req.payload.find({
          collection: 'learning-nodes', overrideAccess: true, req,
          where: { kind: { equals: 'root' } }, depth: 0, limit: 2,
        })
        if (roots.docs.some(n => n.id !== originalDoc?.id)) throw new Error('Only one root is allowed.')
      } else {
        if (!parent) throw new Error('Choose a parent in the learning tree.')
        const seen = new Set<string>(originalDoc ? [String(originalDoc.id)] : [])
        let current: string | number | null = parent
        while (current !== null) {
          if (seen.has(String(current))) throw new Error('This move would create a cycle.')
          seen.add(String(current))
          const ancestor = await req.payload.findByID({
            collection: 'learning-nodes', id: current, overrideAccess: true, depth: 0, req,
          })
          if (['quiz', 'exam', 'exercise'].includes(ancestor.kind)) throw new Error('Assessments cannot have children.')
          current = relationID(ancestor.parent)
        }
      }
      return data
    }],
    beforeDelete: [async ({ id, req }) => {
      const children = await req.payload.find({
        collection: 'learning-nodes', overrideAccess: true, req, depth: 0, limit: 1,
        where: { parent: { equals: id } },
      })
      if (children.totalDocs) throw new Error('Delete child nodes first to preserve tree integrity.')
    }],
    afterChange: [({ doc }) => { invalidate(); return doc }],
    afterDelete: [({ doc }) => { invalidate(); return doc }],
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 160 },
    { name: 'slug', type: 'slug', useAsSlug: 'title' },
    { name: 'kind', type: 'select', required: true, options: ['root', 'topic', 'subtopic', 'lesson', 'exercise', 'quiz', 'exam'] },
    { name: 'parent', type: 'relationship', relationTo: 'learning-nodes', index: true },
    { name: 'description', type: 'textarea' },
    { name: 'explanation', type: 'textarea' },
    { name: 'code', type: 'code', admin: { language: 'c' } },
    { name: 'output', type: 'textarea' },
    { name: 'notes', type: 'textarea' },
    { name: 'takeaways', type: 'textarea' },
    { name: 'diagram', type: 'upload', relationTo: 'media' },
    { name: 'minutes', type: 'number', defaultValue: 5, min: 1 },
    { name: 'difficulty', type: 'select', options: ['beginner', 'intermediate', 'advanced'], defaultValue: 'beginner' },
    { name: 'passingScore', type: 'number', min: 0, max: 100, defaultValue: 70 },
    { name: 'duration', type: 'number', min: 1, defaultValue: 15 },
    { name: 'attemptLimit', type: 'number', min: 1, defaultValue: 3 },
    { name: 'available', type: 'checkbox', defaultValue: true },
    { name: 'questions', type: 'array', fields: [
      { name: 'question', type: 'textarea', required: true },
      { name: 'type', type: 'select', options: ['multiple-choice', 'true-false', 'identification', 'code-output', 'problem-solving'], defaultValue: 'multiple-choice' },
      { name: 'choices', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
      { name: 'answer', type: 'text', required: true, access: { read: staff } },
      { name: 'explanation', type: 'textarea', access: { read: staff } },
      { name: 'points', type: 'number', min: 1, defaultValue: 1 },
    ] },
  ],
}
