import { copyFile, mkdir } from 'node:fs/promises'

// Bundle the font with the app so learning never calls a font service.
const source = 'node_modules/@fontsource-variable/dm-sans'
await mkdir('site/fonts', { recursive: true })
await copyFile(source + '/LICENSE', 'site/fonts/LICENSE.txt')
for (const subset of ['latin', 'latin-ext']) {
  await copyFile(source + '/files/dm-sans-' + subset + '-wght-normal.woff2',
    'site/fonts/' + subset + '.woff2')
}
