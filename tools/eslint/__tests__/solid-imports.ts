// Both the source scan and the ESLint config must enforce these component boundaries.
export const solidMechanisms = [
	...[
		'createSignal',
		'createMemo',
		'createEffect',
		'createRenderEffect',
		'createComputed',
		'createRoot',
		'createResource',
		'onMount',
		'onCleanup',
		'useContext',
		'children',
		'createUniqueId',
	].map((name) => ({ name, module: 'solid-js' })),
	...['createStore', 'createMutable', 'modifyMutable', 'produce', 'reconcile', 'unwrap'].map(
		(name) => ({ name, module: 'solid-js/store' }),
	),
]

export const allowedSolidImports = [
	"import { createResource } from 'solid-js-helpers'",
	"import { produce } from './produce'",
	"import { Show, For, Index, Switch, Match, splitProps, type JSX } from 'solid-js'",
	"import { Dynamic } from 'solid-js/web'",
	"import type { Store } from 'solid-js/store'",
	"import { type SetStoreFunction } from 'solid-js/store'",
]
