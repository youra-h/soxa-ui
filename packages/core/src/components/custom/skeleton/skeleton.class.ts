import { TChangeEvent } from '../../../common'
import type { TSkeletonVariant } from './types'
import { TComponentView } from '../../base/component-view'
import type { TDefaultValues } from '../../base/component'
import type {
	ISkeleton,
	ISkeletonProps,
	TSkeletonAnimation,
	TSkeletonEvents,
	TSkeletonShape,
} from './types'

export default class TSkeleton
	extends TComponentView<ISkeletonProps, TSkeletonEvents>
	implements ISkeleton
{
	static override baseClass = 'so-skeleton'

	static defaultValues: typeof TComponentView.defaultValues &
		TDefaultValues<ISkeletonProps, 'width' | 'height', 'shape' | 'animation' | 'variant'> = {
		...TComponentView.defaultValues,
		shape: undefined,
		animation: undefined,
		variant: undefined,
		width: 'auto',
		height: 'auto',
	}

	protected _variant: TSkeletonVariant | undefined
	protected _shape: TSkeletonShape | undefined
	protected _animation: TSkeletonAnimation | undefined
	protected _width: number | string
	protected _height: number | string

	constructor(props: Partial<ISkeletonProps> = {}) {
		super(props)

		const ctor = new.target as typeof TSkeleton

		this._shape = props.shape ?? ctor.defaultValues.shape
		this._animation = props.animation ?? ctor.defaultValues.animation
		this._width = props.width ?? ctor.defaultValues.width
		this._height = props.height ?? ctor.defaultValues.height

		// Форма, анимация и вариант — значения темы: модификатор с префиксом,
		// а без значения его нет вовсе (`swap` пропускает пустое).
		this._classes.swap({ prefix: '--shape-', newValue: this._shape })
		this._classes.swap({ prefix: '--animation-', newValue: this._animation })

		this._variant = props.variant ?? ctor.defaultValues.variant
		this._classes.swap({ prefix: '--variant-', newValue: this._variant })

		// Пока показана заглушка, область помечена `aria-busy`: скринридер
		// знает, что содержимое ещё меняется, и не зачитывает промежуточное.
		//
		// Сама заглушка скрывается через `aria-hidden` в разметке, а не здесь:
		// она отдельный элемент внутри, а этот набор — про корень. Скрывать
		// корень нельзя, в нём лежит слот с настоящим содержимым.
		this.events.on('change:present', () => this._syncBusyAria())

		this._syncBusyAria()
	}

	protected _syncBusyAria(): void {
		this._aria.add('aria-busy', this.present ? 'true' : null)
	}

	get variant(): TSkeletonVariant | undefined {
		return this._variant
	}

	set variant(value: TSkeletonVariant | undefined) {
		if (value === this._variant) return

		const e = new TChangeEvent(value, this._variant)

		this.events.emit('change:variant:before', e)

		if (e.defaultPrevented || e.value === this._variant) return

		this._variant = e.value
		this._classes.swap({ prefix: '--variant-', oldValue: e.oldValue, newValue: e.value })
		this.events.emit('change:variant', { newValue: e.value, oldValue: e.oldValue })
	}

	get shape(): TSkeletonShape | undefined {
		return this._shape
	}

	set shape(value: TSkeletonShape | undefined) {
		const oldShape = this.shape

		if (value === this._shape) return

		this._classes.swap({ prefix: '--shape-', oldValue: this._shape, newValue: value })
		this._shape = value
		this.events.emit('change:shape', { newValue: value, oldValue: oldShape })
	}

	get animation(): TSkeletonAnimation | undefined {
		return this._animation
	}

	set animation(value: TSkeletonAnimation | undefined) {
		const oldAnimation = this.animation

		if (value === this._animation) return

		this._classes.swap({ prefix: '--animation-', oldValue: this._animation, newValue: value })
		this._animation = value
		this.events.emit('change:animation', { newValue: value, oldValue: oldAnimation })
	}

	get width(): number | string {
		return this._width
	}

	set width(value: number | string) {
		const oldWidth = this.width

		if (value === this._width) return

		this._width = value
		this.events.emit('change:width', { newValue: value, oldValue: oldWidth })
	}

	get height(): number | string {
		return this._height
	}

	set height(value: number | string) {
		const oldHeight = this.height

		if (value === this._height) return

		this._height = value
		this.events.emit('change:height', { newValue: value, oldValue: oldHeight })
	}

	getProps(): ISkeletonProps {
		return {
			...super.getProps(),
			variant: this._variant,
			shape: this._shape,
			animation: this._animation,
			width: this._width,
			height: this._height,
		} as ISkeletonProps
	}
}
