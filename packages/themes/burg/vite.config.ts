import path from 'node:path'
import { defineConfig } from 'vite'
import { componentSheets, hoistRegistrations } from '../build/layers.ts'

export default defineConfig({
	root: import.meta.dirname,
	plugins: [componentSheets('burg')],
	css: { postcss: { plugins: [hoistRegistrations()] } },
	build: {
		outDir: 'dist',
		// CSS watch and one-off rebuilds share dist with the separate setup build.
		emptyOutDir: false,
		rollupOptions: {
			input: path.resolve(import.meta.dirname, 'src/index.css'),
			output: { assetFileNames: 'index.css' },
		},
	},
})
