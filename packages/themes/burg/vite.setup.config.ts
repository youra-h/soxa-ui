import { mergeConfig } from 'vite'
import { resolve } from 'node:path'
import { libConfig } from '../../../tools/vite/lib.config.ts'

export default mergeConfig(
	libConfig({
		name: '@soxa-ui/theme-burg',
		root: import.meta.dirname,
		entry: 'setup/index.ts',
		outDir: 'dist/setup',
	}),
	{
		build: {
			lib: {
				entry: [
					resolve(import.meta.dirname, 'setup/index.ts'),
					resolve(import.meta.dirname, 'setup/variants.ts'),
					resolve(import.meta.dirname, 'setup/views.ts'),
				],
			},
		},
	},
)
