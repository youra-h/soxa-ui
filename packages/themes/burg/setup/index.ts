/// <reference types="@soxa-ui/theme-burg" preserve="true" />

import { TTable, TTabs, TToasts } from '@soxa-ui/core'
import { defineTheme } from '@soxa-ui/setup'
import { TTableHeadPlugin, TTabsViewPlugin, TToastsFrontPlugin } from '@soxa-ui/theme-base/setup'

const plugins = [
	{ type: TTabs, plugins: [TTabsViewPlugin] },
	{ type: TTable, plugins: [TTableHeadPlugin] },
	{ type: TToasts, plugins: [TToastsFrontPlugin] },
]

const theme = defineTheme({ name: 'burg', plugins })

export default theme
