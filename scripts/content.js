import { readFile, readdir } from 'node:fs/promises'

const root = new URL('../site/content/', import.meta.url)
const read = async url => JSON.parse(await readFile(url, 'utf8'))
const byOrder = (a, b) => (a.order ?? 100) - (b.order ?? 100) || a.id.localeCompare(b.id)

// A topic folder and its JSON files are the entire manifest. No route changes
// or import statements are needed when a new set of cards is added.
export async function readContent() {
  const topics = []
  for (const dir of await readdir(root, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue
    const base = new URL(dir.name + '/', root)
    const topic = await read(new URL('topic.json', base))
    const files = (await readdir(base)).filter(file => file.endsWith('.json') && file !== 'topic.json')
    const packs = await Promise.all(files.map(file => read(new URL(file, base))))
    topics.push({ ...topic, packs: packs.sort(byOrder) })
  }
  return topics.sort(byOrder)
}
