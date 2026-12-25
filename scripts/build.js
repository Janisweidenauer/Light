import { copyFile, mkdir, writeFile } from 'node:fs/promises'
import { readContent } from './content.js'

// Bundle the font with the app so learning never calls a font service.
const source = 'node_modules/@fontsource-variable/dm-sans'
await mkdir('site/fonts', { recursive: true })
await copyFile(source + '/LICENSE', 'site/fonts/LICENSE.txt')
for (const subset of ['latin', 'latin-ext']) {
  await copyFile(source + '/files/dm-sans-' + subset + '-wght-normal.woff2',
    'site/fonts/' + subset + '.woff2')
}

// A single request for all topics, including the verb stems used by the generator.
await writeFile('site/lessons.json', JSON.stringify(await readContent()))
