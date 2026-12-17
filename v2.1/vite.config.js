import { defineConfig } from 'vite'
// Keep the exported game playable directly from file:// as well as in an iframe.
export default defineConfig({
  base: './',
  optimizeDeps: { noDiscovery: true },
  build: { modulePreload: false },
  plugins: [
    {
      name: 'standalone',
      enforce: 'post',
      generateBundle(_, bundle) {
        const html = bundle['index.html']
        for (const [name, item] of Object.entries(bundle)) {
          if (item.type === 'chunk') {
            html.source = html.source.replace(
              /<script type="module"[^>]+><\/script>/,
              () =>
                '<script type="module">' + item.code.replaceAll('</script', '<\\/script') + '</script>',
            )
          } else if (name.endsWith('.css')) {
            html.source = html.source.replace(
              /<link rel="stylesheet"[^>]+>/,
              () => '<style>' + item.source + '</style>',
            )
          } else continue
          delete bundle[name]
        }
      },
    },
  ],
})
