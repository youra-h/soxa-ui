import type { TThemeRegistry } from '../../../common'
import type { TValuePayload } from '../../../common'
import type { IControl, IControlProps, TControlVariantEvents } from '../../base/control'

/** Color variants supplied by the theme for FileUpload. */
export interface IFileUploadVariants extends TThemeRegistry {}

export type TFileUploadVariant = Extract<keyof IFileUploadVariants, string>

export interface IFileUploadProps extends IControlProps {
	variant?: TFileUploadVariant
	accept?: string
	name?: string
	form?: string
	multiple?: boolean
	required?: boolean
	/** Per-file size limit in bytes. Zero permits only empty files. */
	maxFileSize?: number
	/** Maximum number of retained files. Defaults to no additional limit. */
	maxFiles?: number
}

export interface IFileUploadItem {
	readonly id: number
	readonly file: File
}

export type TFileUploadRejectionReason = 'type' | 'size' | 'count'

export interface IFileUploadRejection {
	readonly file: File
	readonly reason: TFileUploadRejectionReason
}

export type TFileUploadEvents = TControlVariantEvents<TFileUploadVariant | undefined> & {
	'change:settings': () => void
	'change:files': (payload: TValuePayload<readonly File[]>) => void
	'change:rejections': () => void
	selection: () => void
	reject: (rejections: readonly IFileUploadRejection[]) => void
}

export interface IFileUpload extends IControl<IFileUploadProps, TFileUploadEvents> {
	accept: string
	name: string
	form: string
	multiple: boolean
	required: boolean
	maxFileSize: number
	maxFiles: number
	dragging: boolean
	readonly items: readonly IFileUploadItem[]
	readonly files: readonly File[]
	readonly rejections: readonly IFileUploadRejection[]
	addFiles(files: readonly File[]): void
	removeFile(id: number): void
	resetFiles(): void
}
