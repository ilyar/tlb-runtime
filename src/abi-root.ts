import { TLBSchemaError } from './errors';
import { unwrap } from './Result';
import { Schema } from './schema/Schema';
import type { TLBConstructor, TLBFieldType, TLBType } from './types';

// Match the compiled layout so comments and tag spelling do not affect recognition.
let standardVarUint: string | undefined;
function isStandardVarUint(c: TLBConstructor): boolean {
    if (c.tag.bitLen || c.constraints.length) return false;
    const layout = (ctor: TLBConstructor) => JSON.stringify([ctor.parameters, ctor.fields]);
    if (!standardVarUint) {
        const schema = unwrap(Schema.from('var_uint$_ {n:#} len:(#< n) value:(uint (len * 8)) = VarUInteger n;'));
        standardVarUint = layout(schema.getTLBTypes().get('VarUInteger')!.constructors[0]);
    }
    return layout(c) === standardVarUint;
}

export function abiRootTypes(all: ReadonlyMap<string, TLBType>, root: string): ReadonlyMap<string, TLBType> {
    const result = new Map<string, TLBType>();
    const instances = new Map<string, string>();
    function visit(name: string, args: TLBFieldType[]) {
        const type = all.get(name);
        if (!type) throw new TLBSchemaError('Unknown ABI root or field type: ' + name);
        // Maybe has a dedicated writer which requires its original type argument.
        if (name === 'Maybe' && args.length)
            throw new TLBSchemaError('Maybe: ABI specialization cannot preserve the nullable data representation');
        const key = JSON.stringify(args);
        if (instances.has(name)) {
            if (instances.get(name) !== key)
                throw new TLBSchemaError(name + ': multiple specializations require different data kinds');
            return;
        }
        instances.set(name, key);
        const constructors = type.constructors.map((c) => {
            if (
                args.length !== c.parameters.length ||
                c.parameters.some((p) => p.variable.type !== 'Type' || p.variable.negated)
            )
                throw new TLBSchemaError(name + ': expected concrete type arguments');
            const bindings = new Map(c.parameters.map((p, i) => [p.variable.name, args[i]]));
            function substitute(t: TLBFieldType): TLBFieldType {
                if (t.kind === 'TLBRefType' || t.kind === 'TLBCellInsideType' || t.kind === 'TLBHashmapType')
                    return { ...t, value: substitute(t.value) };
                if (t.kind !== 'TLBNamedType') return t;
                return (
                    (!t.arguments.length && bindings.get(t.name)) || { ...t, arguments: t.arguments.map(substitute) }
                );
            }
            const fields = c.fields
                .filter((f) => !(f.implicit && f.name && bindings.has(f.name)))
                .map((f) => ({ ...f, fieldType: lower(substitute(f.fieldType)) }));
            return { ...c, fields, parameters: [] };
        });
        result.set(name, { ...type, constructors });
    }
    function lower(t: TLBFieldType): TLBFieldType {
        if (t.kind === 'TLBRefType' || t.kind === 'TLBCellInsideType' || t.kind === 'TLBHashmapType')
            return { ...t, value: lower(t.value) };
        if (t.kind !== 'TLBNamedType' || !all.has(t.name)) return t;
        const cs = all.get(t.name)!.constructors;
        const [arg] = t.arguments;
        if (
            t.name === 'VarUInteger' &&
            cs.length === 1 &&
            isStandardVarUint(cs[0]) &&
            t.arguments.length === 1 &&
            arg.kind === 'TLBNumberType' &&
            arg.bits.kind === 'TLBNumberExpr' &&
            [16, 32].includes(arg.bits.n)
        )
            return {
                kind: 'TLBVarIntegerType',
                signed: false,
                upperBound: arg.bits,
                n: { kind: 'TLBNumberExpr', n: Math.log2(arg.bits.n) },
            };
        visit(t.name, t.arguments);
        return { ...t, arguments: [] };
    }
    visit(root, []);
    return result;
}
