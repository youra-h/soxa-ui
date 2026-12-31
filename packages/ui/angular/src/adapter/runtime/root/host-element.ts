/**
 * Элемент потребителя как хост компонента: проверка, что шаблон в него
 * отрисуется, снятие атрибутов-входов и перенос написанного на нём на узел
 * внутри. AGENTS.md (Angular), «Поле: атрибуты потребителя делятся».
 */

import {
	DestroyRef,
	ElementRef,
	HostAttributeToken,
	Renderer2,
	effect,
	inject,
} from '@angular/core'
import type { TForwardOptions } from '../../attrs/host'
import { TForwardRegistry } from '../../attrs/registry'
import { onNode, type TNode } from './paint'

/** Пустые элементы HTML и поля с текстом или опциями: шаблон в них не отрисуется. */
const NO_TEMPLATE_HOSTS: ReadonlySet<string> = new Set([
	'area',
	'base',
	'br',
	'col',
	'embed',
	'hr',
	'img',
	'input',
	'link',
	'meta',
	'param',
	'source',
	'track',
	'wbr',
	'textarea',
	'select',
])

const ELEMENT_NODE = 1

function isElement(node: Node): node is Element {
	return node.nodeType === ELEMENT_NODE
}

/**
 * Requires a host element that can render the component template.
 * Angular skips the `<ng-container>` check in production, so report the
 * invalid host before the first write to the node fails.
 */
export function assertTemplateHost(node: Node): asserts node is Element {
	if (!isElement(node)) {
		throw new Error(
			'@soxa-ui/angular: <ng-container> has no element to receive the component attributes. Use a host element from the component selector, such as <div so-toasts> or <button so-button>.',
		)
	}

	if (!NO_TEMPLATE_HOSTS.has(node.localName)) return

	throw new Error(
		`@soxa-ui/angular: <${node.localName}> cannot render the component template. Use a host that can contain children, such as the default in the component selector (<div so-input>, <div so-textarea> or <span so-check-box>).`,
	)
}

/** Элемент потребителя, на котором стоит компонент. */
export function hostElement(): Element {
	// `Node`, а не `any`: на `<ng-container>` хост — комментарий
	const host = inject<ElementRef<Node>>(ElementRef).nativeElement

	assertTemplateHost(host)

	return host
}

/**
 * Requires the registry used by the application renderer. A provider in a
 * child injector can supply a registry without enabling binding forwarding.
 */
export function forwardRegistry(host: Element): TForwardRegistry {
	const registry = inject(TForwardRegistry, { optional: true })

	if (registry?.served) return registry

	throw new Error(
		`@soxa-ui/angular: The component on <${host.localName}> needs provideAttrs() to forward bindings such as [attr.x] and [title] and listeners such as (focus) to its inner element. Add provideAttrs() from @soxa-ui/angular to appConfig.providers for both browser and server. A route or component provider cannot replace the application renderer.`,
	)
}

/**
 * Статический атрибут с именем входа — запись входа: Angular ставит его на
 * элемент ещё до конструктора.
 */
export function clearInputAttributes(element: Element, own: readonly string[]): void {
	for (const name of own) element.removeAttribute(name)
}

/**
 * Написанное на хосте — узлу `target()`. Статику разметки база переносит сама,
 * привязки и слушатели доносит рендерер адаптера через запись хоста. Что
 * остаётся на хосте, решает запись — одно правило для обоих путей.
 *
 * Эффекты заводятся в этом порядке до раскладки корня: атрибуты потребителя
 * встают на узел раньше наборов ядра, и имя, которое называет ядро, остаётся
 * за ядром.
 */
export function forwardTo(
	registry: TForwardRegistry,
	host: Element,
	target: TNode,
	own: readonly string[],
	options: TForwardOptions = {},
): void {
	const forwarded = registry.register(host, own, options)

	moveAttributes(host, target, (name) => forwarded.keepsAttribute(name))
	effect(() => forwarded.attach(target()))
	inject(DestroyRef).onDestroy(() => forwarded.release())
}

/**
 * Чей атрибут, база узнаёт по скомпилированной разметке потребителя
 * (`HostAttributeToken`), а не по узлу: на узле стоят ещё инкапсуляция стилей и
 * разметка сервера. `HostAttributeToken` разрешается только в конструкторе.
 * Ставит их рендерер адаптера: узел бывает хостом сам (цепочка хостов).
 */
function moveAttributes(host: Element, target: TNode, stays: (name: string) => boolean): void {
	const moved = new Map<string, string>()

	for (const name of host.getAttributeNames()) {
		if (stays(name)) continue

		const value = inject(new HostAttributeToken(name), { optional: true })

		if (value === null) continue

		moved.set(name, value)
		host.removeAttribute(name)
	}

	if (moved.size === 0) return

	const renderer = inject(Renderer2)

	onNode(target, (node) => {
		for (const [name, value] of moved) renderer.setAttribute(node, name, value)
	})
}
