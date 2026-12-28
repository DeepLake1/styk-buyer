import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
export default defineConfig({
  base: './',
  plugins: [
    viteSingleFile(),
    {
      name: 'notices',
      transformIndexHtml(html) {
        const notices = readFileSync('NOTICES.txt', 'utf8')
        return html.replace(
          '</body>',
          '<script type="text/plain" id="licenses">' + notices + '</script></body>',
        )
      },
    },
  ],
  build: { assetsInlineLimit: 3000000 },
})
