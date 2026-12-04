import { describe, expect, it } from 'vitest'
import ts from 'typescript'
import { SymbolicMemberTypes } from './symbolic-members'

const source = ts.createSourceFile(
	'registry.ts',
	`
 export interface Registry {}
 export type Variant = Extract<keyof Registry, string>
 export type Payload<T> = { newValue: T; oldValue: T }
 type Inner<T> = { event: (payload: Payload<T>) => void }
 type Middle<T> = Inner<T>
 export type Concrete = Middle<Variant | undefined>
 export type Surface = Pick<Concrete, 'event'>
 export type Scalar = Middle<string | undefined>
 export type Unbound<T> = Middle<T>
 type Defaults<T = Variant | undefined> = Inner<T>
 export type Defaulted = Defaults
 interface Inherited<T> extends Inner<T> {}
 export type FromInterface = Inherited<Variant | undefined>
`,
	ts.ScriptTarget.Latest,
	true,
)
const options: ts.CompilerOptions = { strict: true, noEmit: true, types: [] }
const host = ts.createCompilerHost(options)
const original = host.getSourceFile.bind(host)
host.getSourceFile = (name, ...args) => (name === 'registry.ts' ? source : original(name, ...args))
const program = ts.createProgram(['registry.ts'], options, host)
const checker = program.getTypeChecker()
const reader = new SymbolicMemberTypes(checker, source)

function read(name: string) {
	const declaration = source.statements.find(
		(node) => ts.isTypeAliasDeclaration(node) && node.name.text === name,
	)
	if (!declaration || !ts.isTypeAliasDeclaration(declaration))
		throw new Error('Missing fixture alias')
	const type = checker.getTypeFromTypeNode(declaration.type)
	const member = checker.getPropertyOfType(type, 'event')?.declarations?.[0]
	if (!member) throw new Error('Missing fixture event')
	return reader.read(type, member)
}

describe('symbolic generic event types', () => {
	it.each(['Concrete', 'Surface', 'Defaulted', 'FromInterface'])(
		'preserves the empty registry through %s',
		(name) => {
			expect(read(name)).toBe(
				'(payload: import("@soxa-ui/core").Payload<import("@soxa-ui/core").Variant | undefined>) => void',
			)
		},
	)
	it.each(['Scalar', 'Unbound'])(
		'leaves %s to the checker instead of guessing its substitution',
		(name) => {
			expect(read(name)).toBeUndefined()
		},
	)
})
