import { inventory } from './build/entries.ts'
import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: inventory(process.cwd()).entry,
  dts: { tsconfig: 'tsconfig.lib.json' },
  logLevel: 'warn',
  format: ['esm'],
  exports: false,
})
