import { build } from 'vite'
import fs from 'node:fs'
const { output } = await build({
  base: './',
  build: {
    target: 'esnext',
    write: false,
    assetsInlineLimit: Infinity,
    rollupOptions: { input: 'models/index.html' },
    chunkSizeWarningLimit: 4500,
  },
})
const code = output.find((x) => x.type === 'chunk').code
const html = output
  .find((x) => x.fileName.endsWith('html'))
  .source.replace(
    /<script [^>]*src="[^"]+"[^>]*><\/script>/,
    () => '<script type="module">' + code.replaceAll('</script', '<\\/script') + '</script>',
  )
fs.mkdirSync('dist/models', { recursive: true })
fs.writeFileSync(
  'dist/models/index.html',
  html +
    '\n<!--' +
    fs.readFileSync('node_modules/three/LICENSE', 'utf8') +
    '\n' +
    fs.readFileSync('node_modules/meshoptimizer/LICENSE.md', 'utf8') +
    '-->',
)
