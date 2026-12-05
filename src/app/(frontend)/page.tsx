import RootsApp from './roots-app'
import { getLearningTree } from '@/lib/learning-tree'

export default async function HomePage() {
  return <RootsApp initialNodes={await getLearningTree()} />
}
export const dynamic = 'force-dynamic'
