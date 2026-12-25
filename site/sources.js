// Tests use the exact same input and sorting as the production build.
async function readTopics() {
  if (typeof window === 'undefined') return (await import('../scripts/content.js')).readContent()
  const response = await fetch(new URL('./lessons.json', import.meta.url), { cache: 'no-store' })
  if (!response.ok) throw new Error('Lerninhalte konnten nicht geladen werden.')
  return response.json()
}
export const sources = await readTopics()
export const packs = new Map(sources.flatMap(t => t.packs.map(p => [p.id, p])))
