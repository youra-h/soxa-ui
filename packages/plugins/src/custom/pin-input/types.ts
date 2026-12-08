import type { TPluginEvents } from '../../base'

export type TPinInputPluginEvents = TPluginEvents & { 'change:fields': () => void }

export interface IPinInputField {
	index: number
	literal: string
	value: string
	disabled: boolean
	readonly: boolean
	required: boolean
	attrs: Record<string, string | null>
}
