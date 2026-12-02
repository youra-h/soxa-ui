import type { TOrientation, TThemeRegistry, TValuePayload } from '../../../common'
import type {
	IComponentView,
	IComponentViewProps,
	TComponentViewEvents,
} from '../../base/component-view'
import type { TSlideEdge } from '../slide'
import type { ISplitterPanelConfig } from './panel/types'

export interface ISplitterViews extends TThemeRegistry {}

/** Theme-defined grip treatment. The built-in `none` hides the grip. */
export type TSplitterView = 'none' | Extract<keyof ISplitterViews, string>

export interface ISplitterProps extends IComponentViewProps {
	/** Panel configuration in the same order as the rendered panels. Sizes are percentages. */
	panels?: readonly ISplitterPanelConfig[]
	/** Direction in which the panels are laid out. */
	orientation?: TOrientation
	/** Distance from the divider's center to each neighboring panel, in pixels. */
	offset?: number
	/** Width of the divider and its hit area in pixels. Defaults to the theme's size scale. */
	width?: number
	/** Grip appearance. Omit for the theme default or use 'none' to hide the grip. */
	view?: TSplitterView
	disabled?: boolean
}

export type TSplitterEvents = TComponentViewEvents & {
	'change:panels': (payload: TValuePayload<readonly ISplitterPanelConfig[]>) => void
	'change:orientation': (payload: TValuePayload<TOrientation>) => void
	'change:offset': (payload: TValuePayload<number>) => void
	'change:width': (payload: TValuePayload<number | undefined>) => void
	'change:view': (payload: TValuePayload<TSplitterView | undefined>) => void
	'change:disabled': (payload: TValuePayload<boolean>) => void
	'change:sizes': (payload: TValuePayload<readonly number[]>) => void
	'change:activeThumb': (payload: TValuePayload<number | undefined>) => void
	commit: (sizes: readonly number[]) => void
}

export interface ISplitter extends IComponentView<ISplitterProps, TSplitterEvents> {
	panels: readonly ISplitterPanelConfig[]
	orientation: TOrientation
	offset: number
	width: number | undefined
	view: TSplitterView | undefined
	readonly splitterStyle: Record<string, string>
	disabled: boolean
	readonly sizes: readonly number[]
	readonly inverted: boolean
	readonly largeStep: number
	readonly activeThumb: number | undefined
	grab(index: number, fraction: number): boolean
	drag(fraction: number): void
	release(): void
	shift(index: number, count: number): void
	moveToEdge(index: number, edge: TSlideEdge): void
	indexOf(panel: string): number
	activate(index: number): void
	togglePanel(panel: string): void
	rangeOf(index: number): readonly [min: number, max: number]
}
