import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts', 'src/auth.ts', 'src/client.ts', 'src/webhook.ts'],
  dts: { tsconfig: 'tsconfig.lib.json' },
  shims: true,
  format: ['esm'],
  exports: false,
})
