// Usage: pnpm seed
// Inserts the "Programming Fundamentals" content pack (1 root, 1 topic, 2 subtopics, 8 lessons)
// plus 2 practice quizzes into the learning-nodes collection, all Published.
// Safe to run more than once: existing nodes (matched by kind + title + parent) are updated,
// not duplicated.
import { getPayload } from 'payload'
import config from '../payload.config'
import { programmingFundamentals } from './programming-fundamentals'
import { quizzes } from './quizzes'

const payload = await getPayload({ config: await config })
const ids = new Map<string, string | number>()
let created = 0
let updated = 0

async function upsert(key: string, kind: string, title: string, parent: string | number | null, data: Record<string, unknown>) {
  // The tree allows only one root, so reuse whatever root exists.
  const existing = await payload.find({
    collection: 'learning-nodes',
    overrideAccess: true,
    draft: true,
    depth: 0,
    limit: 1,
    where:
      kind === 'root'
        ? { kind: { equals: 'root' } }
        : { and: [{ kind: { equals: kind } }, { title: { equals: title } }, { parent: { equals: parent } }] },
  })
  const full = { title, kind, parent, available: true, _status: 'published', ...data } as never
  if (existing.docs[0]) {
    const doc = await payload.update({ collection: 'learning-nodes', id: existing.docs[0].id, data: full, overrideAccess: true, draft: false })
    ids.set(key, doc.id)
    updated++
    console.log(`  updated  ${kind.padEnd(8)} ${title}`)
  } else {
    const doc = await payload.create({ collection: 'learning-nodes', data: full, overrideAccess: true, draft: false })
    ids.set(key, doc.id)
    created++
    console.log(`  created  ${kind.padEnd(8)} ${title}`)
  }
}

try {
  for (const node of programmingFundamentals) {
    const parent = node.parentKey ? ids.get(node.parentKey) : null
    if (node.parentKey && parent === undefined) throw new Error(`Missing parent for "${node.title}"`)
    await upsert(node.key, node.kind, node.title, parent ?? null, {
      description: node.description,
      explanation: node.explanation,
      code: node.code ?? '',
      output: node.output ?? '',
      notes: node.notes,
      takeaways: node.takeaways,
      ...(node.minutes ? { minutes: node.minutes } : {}),
      difficulty: 'beginner',
    })
  }

  for (const quiz of quizzes) {
    const parent = ids.get(quiz.parentKey)
    if (parent === undefined) throw new Error(`Missing parent for "${quiz.title}"`)
    await upsert(quiz.key, 'quiz', quiz.title, parent, {
      description: quiz.description,
      minutes: quiz.minutes,
      difficulty: 'beginner',
      passingScore: quiz.passingScore,
      duration: quiz.duration,
      attemptLimit: quiz.attemptLimit,
      questions: quiz.questions.map(q => ({
        question: q.question,
        type: q.type,
        choices: (q.choices ?? []).map(text => ({ text })),
        answer: q.answer,
        explanation: q.explanation,
        points: q.points ?? 1,
      })),
    })
  }

  console.log(`\nDone: ${created} created, ${updated} updated (${programmingFundamentals.length + quizzes.length} nodes).`)
  process.exit(0)
} catch (err) {
  console.error(err)
  process.exit(1)
}
