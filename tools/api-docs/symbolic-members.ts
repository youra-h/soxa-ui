import ts from 'typescript'

type TBinding = { node: ts.TypeNode; scope: TScope }
type TScope = ReadonlyMap<ts.Symbol, TBinding>

/** Preserve source aliases when an unaugmented registry collapses during generic instantiation. */
export class SymbolicMemberTypes {
	private readonly _exports = new Map<ts.Symbol, string>()
	private readonly _printer = ts.createPrinter({ removeComments: true })

	constructor(
		private readonly _checker: ts.TypeChecker,
		core: ts.SourceFile,
	) {
		const module = _checker.getSymbolAtLocation(core)
		if (!module) throw new Error('Missing core module for symbolic types')
		for (const exported of _checker.getExportsOfModule(module)) {
			this._exports.set(this._unalias(exported), exported.name)
		}
	}

	private _unalias(symbol: ts.Symbol): ts.Symbol {
		return symbol.flags & ts.SymbolFlags.Alias ? this._checker.getAliasedSymbol(symbol) : symbol
	}

	read(type: ts.Type, member: ts.Declaration): string | undefined {
		const visited = new Set<ts.Type>()
		const search = (candidate: ts.Type): string | undefined => {
			if (visited.has(candidate)) return
			visited.add(candidate)
			for (const declaration of candidate.aliasSymbol?.declarations ?? []) {
				// Concrete aliases retain the source arguments erased from their instantiated children.
				if (ts.isTypeAliasDeclaration(declaration)) {
					const result = this._walk(declaration.type, member, new Map(), new Set())
					if (result) return result
				}
			}
			for (const child of [
				...(candidate.aliasTypeArguments ?? []),
				...(candidate.isUnionOrIntersection() ? candidate.types : []),
			]) {
				const result = search(child)
				if (result) return result
			}
		}
		return search(type)
	}

	private _walk(
		node: ts.TypeNode | ts.ExpressionWithTypeArguments,
		member: ts.Declaration,
		scope: TScope,
		ancestors: ReadonlySet<ts.Node>,
	): string | undefined {
		if (ancestors.has(node)) return
		const next = new Set(ancestors).add(node)
		if (ts.isParenthesizedTypeNode(node)) return this._walk(node.type, member, scope, next)
		if (ts.isIntersectionTypeNode(node)) {
			for (const part of node.types) {
				const result = this._walk(part, member, scope, next)
				if (result) return result
			}
		}
		if (ts.isTypeLiteralNode(node)) {
			for (const property of node.members) {
				if (property === member && ts.isPropertySignature(property) && property.type) {
					return this._print(property.type, scope)
				}
			}
		}
		if (!ts.isTypeReferenceNode(node) && !ts.isExpressionWithTypeArguments(node)) return
		const raw = this._checker.getSymbolAtLocation(
			ts.isTypeReferenceNode(node) ? node.typeName : node.expression,
		)
		if (!raw) return
		const symbol = this._unalias(raw)
		const binding = scope.get(symbol)
		if (binding) return this._walk(binding.node, member, binding.scope, next)
		for (const declaration of symbol.declarations ?? []) {
			if (!ts.isTypeAliasDeclaration(declaration) && !ts.isInterfaceDeclaration(declaration))
				continue
			const bound = new Map(scope)
			for (const [index, parameter] of (declaration.typeParameters ?? []).entries()) {
				const key = this._checker.getSymbolAtLocation(parameter.name)
				const argument = node.typeArguments?.[index]
				if (key && (argument || parameter.default)) {
					const value = argument ?? parameter.default
					if (value)
						bound.set(key, { node: value, scope: argument ? scope : new Map(bound) })
				}
			}
			if (ts.isTypeAliasDeclaration(declaration)) {
				const result = this._walk(declaration.type, member, bound, next)
				if (result) return result
			} else {
				for (const property of declaration.members) {
					if (property === member && ts.isPropertySignature(property) && property.type)
						return this._print(property.type, bound)
				}
				for (const heritage of declaration.heritageClauses ?? []) {
					for (const base of heritage.types) {
						const result = this._walk(base, member, bound, next)
						if (result) return result
					}
				}
			}
		}
		// Mapped wrappers retain the original member declaration in their source arguments.
		for (const argument of node.typeArguments ?? []) {
			const result = this._walk(argument, member, scope, next)
			if (result) return result
		}
	}

	private _print(node: ts.TypeNode, scope: TScope): string | undefined {
		let substituted = false
		let preservedAlias = false
		let unresolved = false
		const result = ts.transform(node, [
			(context) => {
				const visit = (node: ts.Node, scope: TScope): ts.VisitResult<ts.Node> => {
					if (ts.isTypeReferenceNode(node)) {
						const raw = this._checker.getSymbolAtLocation(node.typeName)
						const symbol = raw && this._unalias(raw)
						const binding = symbol && scope.get(symbol)
						if (binding) {
							substituted = true
							return visit(binding.node, binding.scope)
						}
						if (symbol?.flags && symbol.flags & ts.SymbolFlags.TypeParameter)
							unresolved = true
						const name = symbol && this._exports.get(symbol)
						if (name) {
							if (
								symbol &&
								symbol.flags & ts.SymbolFlags.TypeAlias &&
								this._checker.getTypeAtLocation(node).flags & ts.TypeFlags.Never
							)
								preservedAlias = true
							const updated = ts.visitEachChild(
								node,
								(child) => visit(child, scope),
								context,
							)
							return ts.factory.createImportTypeNode(
								ts.factory.createLiteralTypeNode(
									ts.factory.createStringLiteral('@soxa-ui/core'),
								),
								undefined,
								ts.factory.createIdentifier(name),
								updated.typeArguments,
							)
						}
					}
					return ts.visitEachChild(node, (child) => visit(child, scope), context)
				}
				return (node) =>
					ts.visitNode(node, (child) => visit(child, scope), ts.isTypeNode) ?? node
			},
		])
		try {
			return substituted && preservedAlias && !unresolved
				? this._printer.printNode(
						ts.EmitHint.Unspecified,
						result.transformed[0],
						node.getSourceFile(),
					)
				: undefined
		} finally {
			result.dispose()
		}
	}
}
