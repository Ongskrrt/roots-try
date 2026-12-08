// Usage: pnpm seed
// Inserts the "Programming Fundamentals" content pack (1 root, 1 topic, 2 subtopics, 8 lessons)
// into the learning-nodes collection, all Published. Safe to run more than once:
// existing nodes (matched by kind + title + parent) are updated instead of duplicated.
import { getPayload } from 'payload'
import config from '../payload.config'
import { programmingFundamentals } from './programming-fundamentals'

async function run() {
  const payload = await getPayload({ config: await config })
  const ids = new Map<string, string | number>()
  let created = 0
  let updated = 0

  for (const node of programmingFundamentals) {
    const parent = node.parentKey ? ids.get(node.parentKey) : null
    if (node.parentKey && parent === undefined) throw new Error(`Missing parent for "${node.title}"`)

    const data = {
      title: node.title,
      kind: node.kind,
      parent: parent ?? null,
      description: node.description,
      explanation: node.explanation,
      code: node.code ?? '',
      output: node.output ?? '',
      notes: node.notes,
      takeaways: node.takeaways,
      ...(node.minutes ? { minutes: node.minutes } : {}),
      difficulty: 'beginner' as const,
      available: true,
      _status: 'published' as const,
    }

    // The tree allows only one root, so reuse whatever root exists.
    const existing = await payload.find({
      collection: 'learning-nodes',
      overrideAccess: true,
      draft: true,
      depth: 0,
      limit: 1,
      where:
        node.kind === 'root'
          ? { kind: { equals: 'root' } }
          : { and: [{ kind: { equals: node.kind } }, { title: { equals: node.title } }, { parent: { equals: parent } }] },
    })

    if (existing.docs[0]) {
      const doc = await payload.update({
        collection: 'learning-nodes', id: existing.docs[0].id, data, overrideAccess: true, draft: false,
      })
      ids.set(node.key, doc.id)
      updated++
      console.log(`  updated  ${node.kind.padEnd(8)} ${node.title}`)
    } else {
      const doc = await payload.create({ collection: 'learning-nodes', data, overrideAccess: true, draft: false })
      ids.set(node.key, doc.id)
      created++
      console.log(`  created  ${node.kind.padEnd(8)} ${node.title}`)
    }
  }

  console.log(`\nDone: ${created} created, ${updated} updated (${programmingFundamentals.length} nodes).`)
  process.exit(0)
}

try {
  await run()
} catch (err) {
  console.error(err)
  process.exit(1)
}
