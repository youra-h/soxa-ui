/**
 * Moves a layer and its optional backdrop to a target, leaving a comment at
 * the original location for context lookup and return. Place owners recall
 * panels synchronously. Observers detect removals along the rest of the path.
 * See the Web Components guide for the relocation and rebuild lifecycle.
 */

import { resolveTargetElement } from '@soxa-ui/plugins'
import { TPlaceContext } from '../context/place-context.class'
import { isPlaceOwner } from './marks'
import { isRelocatingRoot, owe, rebuild, relocate } from './relocation'
import { connecting } from './waiting'

/** Текст якоря, который стоит на месте корня, пока корень в цели. */
export const TELEPORT_ANCHOR = 'so-teleport'

export type TTeleportPlace = {
	/** Селектор цели; `null` — цели нет. */
	readonly target: string | null
	readonly contained: boolean
}

type TPlaceScope = Document | ShadowRoot

type TPlaceWatch = {
	readonly observer: MutationObserver
	readonly teleports: Set<TTeleport>
	/** Removals read before relocation, still due to the other subscribers. */
	pending?: Set<Node>
}

const WATCHED: MutationObserverInit = { childList: true, subtree: true }

function removedIn(records: readonly MutationRecord[], removed?: Set<Node>): Set<Node> | undefined {
	for (const record of records) {
		for (const node of record.removedNodes) {
			removed ??= new Set<Node>()
			removed.add(node)
		}
	}

	return removed
}

/** Хозяева мест внутри узла — в свете и в открытых теневых корнях. */
function ownersWithin(scope: ParentNode): Element[] {
	const found: Element[] = []

	for (const element of scope.querySelectorAll('*')) {
		if (isPlaceOwner(element)) found.push(element)
		if (element.shadowRoot) found.push(...ownersWithin(element.shadowRoot))
	}

	return found
}

export class TTeleport {
	private static readonly _watches = new WeakMap<TPlaceScope, TPlaceWatch>()

	/** Узел → корень, за который он стоит в свете контейнера: якорь и спутник. */
	private static readonly _roots = new WeakMap<Node, Element>()

	static rootAt(node: Node): Element | undefined {
		return TTeleport._roots.get(node)
	}

	/** Панели места хозяина — к якорям: он пересобран или снят со страницы. */
	static recall(owner: Element): void {
		const watch = TTeleport._watches.get(owner.ownerDocument)

		if (watch === undefined) return

		TTeleport._followAll([...watch.teleports].filter((each) => each._owner() === owner))
	}

	private _anchor: Comment | null = null
	private _scopes: TPlaceScope[] = []

	constructor(
		private readonly _host: Element,
		private readonly _root: Element = _host,
		private readonly _companion: Element | null = null,
	) {
		if (_companion !== null) TTeleport._roots.set(_companion, _root)
	}

	/** В цель или на место; отдаёт, на своём ли месте корень (цели нет — `false`). */
	place({ target, contained }: TTeleportPlace): boolean {
		const root = this._root
		const wanted = contained ? null : resolveTargetElement(root.ownerDocument, target)

		if (wanted === null) this._home()
		else if (root.parentNode !== wanted) this._moveTo(wanted)

		this._escort()

		return contained || wanted !== null
	}

	/**
	 * Настоящее отключение корня-элемента: якорь и спутник уходят, а элементам
	 * в корне — долг, их отключение от той же операции настоящее.
	 */
	release(): void {
		if (this._root !== this._host) return

		owe(ownersWithin(this._root))

		const anchor = this._anchor

		if (anchor !== null) {
			this._forget(anchor)
			anchor.remove()
		}

		this._companion?.remove()
	}

	private _nodes(): Element[] {
		return this._companion === null ? [this._root] : [this._companion, this._root]
	}

	private _moveTo(target: Element): void {
		const root = this._root

		if (this._anchor === null) {
			const anchor = root.ownerDocument.createComment(TELEPORT_ANCHOR)

			root.before(anchor)
			// Связь места — до переноса: собранное во время него уже видит место
			TPlaceContext.anchor(root, anchor)
			TTeleport._roots.set(anchor, root)
			this._watch(anchor)
			this._anchor = anchor
		}

		const nodes = this._nodes()

		this._relocate(nodes, target, () => {
			for (const node of nodes) target.appendChild(node)
		})
	}

	private _home(): void {
		const anchor = this._anchor

		if (anchor === null) return

		this._forget(anchor)
		this._relocate(this._nodes(), anchor, () => this._return(anchor))
	}

	/** Nested anchors keep their bindings when the layer crosses a shadow boundary. */
	private _relocate(nodes: Element[], destination: Node, move: () => void): void {
		const previous = this._root.getRootNode()
		const scope = previous instanceof ShadowRoot ? previous : this._root.ownerDocument
		const watch =
			previous === destination.getRootNode() ? undefined : TTeleport._watches.get(scope)

		if (!watch) {
			relocate(nodes, move)

			return
		}

		const nested = [...watch.teleports].filter((each) => each._inside(this._root))

		// The document keeps its subscribers. A shadow root loses them before delivery.
		if (previous instanceof ShadowRoot && nested.length > 0) {
			watch.pending = removedIn(watch.observer.takeRecords(), watch.pending)
		}

		const displaced = watch.pending ? TTeleport._displacedIn(nested, watch.pending) : []

		relocate(nodes, move)

		for (const each of nested) {
			if (each._anchor) each._watch(each._anchor)
		}

		TTeleport._followAll(displaced)
	}

	private _inside(root: Element): boolean {
		if (root.contains(this._anchor)) return true

		// Node.contains stops at shadow boundaries, so also check the enclosing hosts.
		return this._scopes.some(
			(scope) => scope instanceof ShadowRoot && root.contains(scope.host),
		)
	}

	/** Спутник — прямо перед корнем, где бы тот ни стоял. */
	private _escort(): void {
		const companion = this._companion
		const root = this._root
		const parent = root.parentNode

		if (companion === null || parent === null || companion.nextSibling === root) return

		relocate([companion], () => parent.insertBefore(companion, root))
	}

	/** Хозяин места — ближайший элемент базы вверх от якоря, в момент вопроса. */
	private _owner(): Node | null {
		if (this._anchor === null) return null

		for (const node of TPlaceContext.ancestors(this._anchor)) {
			if (isPlaceOwner(node)) return node
		}

		return null
	}

	/** Collect the whole batch first because returning a panel changes the subscriptions. */
	private static _displacedIn(
		teleports: Iterable<TTeleport>,
		removed: ReadonlySet<Node>,
	): TTeleport[] {
		const displaced: TTeleport[] = []

		for (const each of teleports) {
			if (each._displaced(removed)) displaced.push(each)
		}

		return displaced
	}

	/** Якорь ушёл, или узел на пути до хозяина снят в этой пачке — и не базой. */
	private _displaced(removed: ReadonlySet<Node>): boolean {
		const anchor = this._anchor

		if (anchor === null) return false
		if (!anchor.isConnected) return true

		for (
			let node: Node | null = anchor;
			node !== null && !isPlaceOwner(node);
			node = TPlaceContext.above(node)
		) {
			if (removed.has(node) && !isRelocatingRoot(node)) return true
		}

		return false
	}

	/**
	 * К якорю с пересборкой: признак прежнего переноса базы, который ещё держится
	 * над панелью, настоящего отключения не глушит.
	 */
	private _follow(): void {
		const anchor = this._anchor

		if (anchor === null) return

		this._forget(anchor)
		rebuild(this._nodes(), () => this._return(anchor))
	}

	/** Одним подключением: корни собираются, когда браузер довёл колбэки всех панелей. */
	private static _followAll(teleports: readonly TTeleport[]): void {
		if (teleports.length === 0) return

		connecting(() => {
			for (const each of teleports) each._follow()
		})
	}

	private _return(anchor: Comment): void {
		const nodes = this._nodes()

		if (!anchor.parentNode) {
			for (const node of nodes) node.remove()

			return
		}

		for (const node of nodes) anchor.before(node)

		anchor.remove()
	}

	private _forget(anchor: Comment): void {
		this._anchor = null
		TPlaceContext.unanchor(this._root)
		TTeleport._roots.delete(anchor)
		this._setScopes([])
	}

	/** The document sees host removals, but each shadow boundary needs its own observer. */
	private _watch(anchor: Comment): void {
		const scopes: TPlaceScope[] = [anchor.ownerDocument]

		for (
			let scope = anchor.getRootNode();
			scope instanceof ShadowRoot;
			scope = scope.host.getRootNode()
		) {
			scopes.push(scope)
		}

		this._setScopes(scopes)
	}

	private static _watchFor(scope: TPlaceScope): TPlaceWatch {
		const existing = TTeleport._watches.get(scope)

		if (existing) return existing

		const teleports = new Set<TTeleport>()
		const observer = new MutationObserver((records) => {
			const removed = removedIn(records, watch.pending)
			watch.pending = undefined

			if (removed) TTeleport._followAll(TTeleport._displacedIn(teleports, removed))
		})

		observer.observe(scope, WATCHED)

		const watch: TPlaceWatch = { observer, teleports }
		TTeleport._watches.set(scope, watch)

		return watch
	}

	/** Keep shared observers and their pending records across changes of scope. */
	private _setScopes(scopes: TPlaceScope[]): void {
		// Unsubscribe from the saved scopes even if the anchor has moved or is detached.
		for (const scope of this._scopes) {
			if (scopes.includes(scope)) continue

			const watch = TTeleport._watches.get(scope)

			if (!watch) continue

			watch.teleports.delete(this)

			if (watch.teleports.size > 0) continue

			watch.observer.disconnect()
			TTeleport._watches.delete(scope)
		}

		for (const scope of scopes) {
			if (!this._scopes.includes(scope)) TTeleport._watchFor(scope).teleports.add(this)
		}

		this._scopes = scopes
	}
}
