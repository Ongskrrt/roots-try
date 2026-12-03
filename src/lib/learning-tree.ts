import 'server-only'
import { unstable_cache } from 'next/cache'
import { getPayloadClient } from './payload'

export const getLearningTree = unstable_cache(async () => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'learning-nodes', overrideAccess: false,
    depth: 1, limit: 1000, sort: 'createdAt', draft: false,
  })
  const visible = new Set(result.docs.filter(n => n.kind === 'root').map(n => n.id))
  const parentID = (n: typeof result.docs[number]) =>
    typeof n.parent === 'object' && n.parent ? n.parent.id : n.parent
  for (let pass = 0; pass < result.docs.length; pass++) {
    let changed = false
    for (const node of result.docs) {
      const parent = parentID(node)
      if (parent && visible.has(parent) && !visible.has(node.id)) { visible.add(node.id); changed = true }
    }
    if (!changed) break
  }
  return result.docs.filter(n => visible.has(n.id))
}, ['roots-published-curriculum-v1'], { tags: ['learning-tree'] })
