import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'vite'

// Inline Vite's single entry, its stylesheet and the texture URLs.
// This copy can be opened via file:// without running an HTTP server.
const result = await build({
  base: './',
  build: { write: false, assetsInlineLimit: Infinity, chunkSizeWarningLimit: 1100 },
})
const output = result.output
const chunk = output.find((file) => file.type === 'chunk' && file.isEntry)
const style = output.find((file) => file.fileName.endsWith('.css'))
const entry = output.find((file) => file.fileName === 'index.html')
if (output.length !== 3 || !chunk || !style || !entry) throw new Error('Unexpected build layout')
const license =
  (await readFile('node_modules/three/LICENSE', 'utf8')) +
  '\n' +
  (await readFile('node_modules/meshoptimizer/LICENSE.md', 'utf8'))
const html = entry.source
  .replace(
    /<script [^>]*src="[^"]+"[^>]*><\/script>/,
    () => '<script type="module">' + chunk.code.replaceAll('</script', '<\\/script') + '</script>',
  )
  .replace(/<link [^>]*href="[^"]+\.css"[^>]*>/, () => '<style>' + style.source + '</style>')
await mkdir('dist', { recursive: true })
await writeFile('dist/Night-Service.html', html + '\n<!-- Three.js\n' + license + '-->\n')
