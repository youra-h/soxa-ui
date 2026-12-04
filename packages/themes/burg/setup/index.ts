/// <reference types="@soxa-ui/theme-burg" preserve="true" />

import { TTable, TTabs, TToasts } from '@soxa-ui/core'
import { defineTheme } from '@soxa-ui/setup'
import { TTableHeadPlugin, TTabsViewPlugin, TToastsFrontPlugin } from '@soxa-ui/theme-base/setup'

import { variants } from './variants'

const plugins = [
	{ type: TTabs, plugins: [TTabsViewPlugin] },
	{ type: TTable, plugins: [TTableHeadPlugin] },
	{ type: TToasts, plugins: [TToastsFrontPlugin] },
]

const theme: { name: string; readonly variants: typeof variants; plugins: typeof plugins } =
	defineTheme({
		variants,
		name: 'burg',
		plugins,
	})

export default theme
