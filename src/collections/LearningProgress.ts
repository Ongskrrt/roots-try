import type { CollectionConfig } from 'payload'
import { owned, staff } from './Users'

export const LearningProgress: CollectionConfig = {
  slug: 'learning-progress',
  admin: { group: 'Learning community' },
  access: { create: ({ req }) => req.user?.collection === 'users', read: owned, update: owned, delete: staff },
  hooks: {
    beforeValidate: [({ data, req }) => {
      if (data && req.user?.collection === 'users') data.student = req.user.id
      return data
    }],
    beforeChange: [async ({ data, req, originalDoc }) => {
      if (req.user?.collection === 'users') data.student = req.user.id
      const node = await req.payload.findByID({
        collection: 'learning-nodes', id: data.node ?? originalDoc?.node,
        overrideAccess: false, user: req.user, req, depth: 0,
      })
      if (['quiz', 'exam', 'exercise'].includes(node.kind)) throw new Error('Assessment progress is calculated from graded attempts.')
      return data
    }],
  },
  fields: [
    { name: 'student', type: 'relationship', relationTo: 'users', required: true, index: true,
      access: { create: () => false, update: () => false } },
    { name: 'node', type: 'relationship', relationTo: 'learning-nodes', required: true, index: true },
    { name: 'status', type: 'select', options: ['in-progress', 'completed'], defaultValue: 'in-progress' },
  ],
}
