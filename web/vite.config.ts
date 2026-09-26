import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import { mapServer } from './scripts/map-server'

const legacyFontFace = /@font-face\s*\{[^{}]*(?:NotoSansSC-VF|763146584cf07102)\.ttf[^{}]*\}/gi

function deduplicateLegacyFonts() {
  return {
    name: 'cloudwing-font-deduplication',
    enforce: 'pre' as const,
    transform(code: string) {
      if (
        !code.includes('@font-face') ||
        (!code.includes('NotoSansSC-VF.ttf') && !code.includes('763146584cf07102.ttf'))
      )
        return null
      legacyFontFace.lastIndex = 0
      return { code: code.replace(legacyFontFace, ''), map: null }
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxy = {
    '/api': { target: env.CLOUDWING_API_TARGET || 'http://127.0.0.1:8080', changeOrigin: true },
  }
  return {
    plugins: [
      mapServer(mode),
      deduplicateLegacyFonts(),
      vue(),
      AutoImport({
        imports: ['vue', 'vue-router', 'pinia'],
        resolvers: [ElementPlusResolver({ importStyle: 'css' })],
        dts: 'src/auto-imports.d.ts',
      }),
      Components({ resolvers: [ElementPlusResolver({ importStyle: 'css' })], dts: 'src/components.d.ts' }),
    ],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    test: { include: ['tests/unit/**/*.test.ts', 'tests/unit/**/*.spec.ts'], environment: 'jsdom' },
    server: {
      proxy,
      port: 5173,
      strictPort: false,
      watch: { ignored: ['**/qa/**', '**/test-results/**', '**/playwright-report/**', '**/dist/**'] },
    },
    preview: { proxy },
  }
})
