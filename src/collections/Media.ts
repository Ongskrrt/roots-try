import type { CollectionConfig } from 'payload'
import { revalidateTag } from 'next/cache'
import { staff } from './Users'

import { createFolderField, createTagField } from 'payload'

const invalidate = () => { try { revalidateTag('learning-tree', { expire: 0 }) } catch {} }

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
    create: staff,
    update: staff,
    delete: staff,
  },
  hooks: {
    afterChange: [({ doc }) => { invalidate(); return doc }],
    afterDelete: [({ doc }) => { invalidate(); return doc }],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    createFolderField({ relationTo: 'folders' }),
    createTagField({ relationTo: 'tags' }),
  ],
  upload: {
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'public, max-age=3600, s-maxage=3600')
      return headers
    },
  },
}
