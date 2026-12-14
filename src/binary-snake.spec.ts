import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { beginCell, Cell } from '@ton/core';
import Ajv from 'ajv';
import Ajv8 from 'ajv8';

import './type-export';
import { DecodeLimitError, runtimeBy, TLBDataError, TLBSchemaError } from './index';

const root = Cell.fromBoc(readFileSync(resolve(__dirname, '../testdata/mldsa44.boc')))[0];
const fixed = '_ hash:uint256 signature:^(SnakeBytes 2420) public_key:^(SnakeBytes 1312) = MlDsa44;';
const raw = '_ hash:uint256 signature:^SnakeData public_key:^SnakeData = MlDsa44;';
const message = (type: string) => '_ data:^' + type + ' = Message;';
const wrap = (cell: Cell) => beginCell().storeRef(cell).endCell();
const input = (data: unknown) => ({ kind: 'Message', data });
const empty = beginCell().endCell();

function failure(action: () => unknown, errorType = TLBDataError) {
    try {
        action();
    } catch (error) {
        expect(error).toBeInstanceOf(errorType);
        return (error as TLBDataError).details;
    }
    throw new Error('Expected a snake error');
}

function sizes(cell: Cell) {
    const result = [];
    for (;;) {
        result.push(cell.bits.length / 8);
        if (!cell.refs.length) return result;
        cell = cell.refs[0];
    }
}

it('preserves the TON ML-DSA-44 root and applies the limit separately to each field', () => {
    expect(root.hash().toString('hex')).toBe('a543d17562c097e44970665cbea848494f3b7358b6f0febe546f1dca011138d0');
    const strict = runtimeBy<{ kind: string; signature: string; public_key: string; hash: bigint }>(fixed, {
        maxSnakeDepth: 20,
    });
    const loose = runtimeBy(raw, { maxSnakeDepth: 20 });
    const data = strict.decodeCell(root, { exact: true });
    expect(data.signature).toHaveLength(4840);
    expect(data.public_key).toHaveLength(2624);
    expect(loose.decodeCell(root)).toEqual(data);
    expect(strict.encodeCell(data).equals(root)).toBe(true);
    expect(loose.encodeCell(data).equals(root)).toBe(true);
    const short = { ...data, signature: String(data.signature).slice(2) };
    expect(loose.decodeCell(loose.encodeCell(short)).signature).toBe(short.signature);
    expect(failure(() => strict.encodeCell(short))).toEqual({
        reason: 'length_mismatch',
        path: 'MlDsa44.signature',
        type: 'SnakeBytes',
        expected: 2420,
        actual: 2419,
        unit: 'bytes',
    });
    for (const schema of [fixed, raw]) {
        const limited = runtimeBy(schema, { maxSnakeDepth: 19 });
        expect(failure(() => limited.decodeCell(root), DecodeLimitError)).toMatchObject({
            reason: 'depth_limit',
            path: 'MlDsa44.signature',
            expected: 19,
            actual: 20,
            unit: 'cells',
        });
    }
});

it('keeps the user-defined ByteChain representation', () => {
    const runtime = runtimeBy(`
        last$_ {m:#} {m <= 127} data:(bits (m * 8)) = ByteChain m 1;
        more$_ {m:#} {n:#} {1 <= m} data:bits1016 next:^(ByteChain m (n + 1)) = ByteChain (m + 127) (n + 2);
        _ hash:uint256 signature:^(ByteChain 2420 20) public_key:^(ByteChain 1312 11) = MlDsa44;
    `);
    const value = runtime.decodeCell(root, { exact: true });
    expect(value.signature).toMatchObject({ kind: 'ByteChain_more', next: { kind: 'ByteChain_more' } });
    expect(runtime.encodeCell(value).equals(root)).toBe(true);
});

it.each([0, 1, 126, 127, 128, 129, 254, 255])('packs %i bytes without a spare continuation', (n) => {
    for (const type of ['SnakeData', '(SnakeBytes ' + n + ')']) {
        const runtime = runtimeBy(message(type));
        const cell = runtime.encodeCell(input('ab'.repeat(n)));
        expect(sizes(cell.refs[0])).toEqual(
            n === 0 ? [0] : Array.from({ length: Math.ceil(n / 127) }, (_, i) => Math.min(127, n - i * 127)),
        );
        expect(runtime.decodeCell(cell, { exact: true })).toEqual(input('ab'.repeat(n)));
    }
});

it('normalizes short fragments only for SnakeData', () => {
    const bytes = Buffer.from('a'.repeat(127) + 'bc');
    function split(n: number) {
        const tail = beginCell().storeBuffer(bytes.subarray(n)).endCell();
        return wrap(beginCell().storeBuffer(bytes.subarray(0, n)).storeRef(tail).endCell());
    }
    const canonical = split(127);
    const alternate = split(126);
    expect(canonical.hash().toString('hex')).toBe('cf79b10b653cd64289a7aa17e4e7392b124ec6541b841056076f878b4047f44f');
    const strict = runtimeBy(message('(SnakeBytes 129)'));
    const loose = runtimeBy(message('SnakeData'));
    expect(strict.encodeCell(strict.decodeCell(canonical)).equals(canonical)).toBe(true);
    expect(loose.encodeCell(loose.decodeCell(alternate)).equals(canonical)).toBe(true);
    for (const exact of [true, false]) {
        expect(failure(() => strict.decodeCell(alternate, { exact }))).toEqual({
            reason: 'fragment_size',
            path: 'Message.data',
            type: 'SnakeBytes',
            cellIndex: 1,
            expected: 127,
            actual: 126,
            unit: 'bytes',
        });
    }
});

it.each([1, 2, 3])('reports malformed bits and refs in fragment %i', (index) => {
    for (const reason of ['unaligned_bits', 'reference_count']) {
        let next: Cell | undefined;
        for (let i = 3; i > 0; i--) {
            const b = beginCell().storeBuffer(Buffer.alloc(i === 3 ? 1 : 127));
            if (next) b.storeRef(next);
            if (i === index) {
                if (reason === 'unaligned_bits') b.storeBit(true);
                else while (b.refs < 2) b.storeRef(empty);
            }
            next = b.endCell();
        }
        for (const type of ['SnakeData', '(SnakeBytes 255)']) {
            const rt = runtimeBy(message(type));
            expect(failure(() => rt.decodeCell(wrap(next!)))).toMatchObject({
                reason,
                cellIndex: index,
                path: 'Message.data',
            });
        }
    }
});

it('requires exactly one continuation until the last byte, including zero-length values', () => {
    const full = beginCell().storeBuffer(Buffer.alloc(127)).endCell();
    for (const [n, cell] of [
        [128, full],
        [0, wrap(empty)],
        [127, beginCell().storeSlice(full.beginParse()).storeRef(empty).endCell()],
    ] as const) {
        const rt = runtimeBy(message('(SnakeBytes ' + n + ')'));
        expect(failure(() => rt.decodeCell(wrap(cell)))).toMatchObject({
            reason: 'reference_count',
            cellIndex: 1,
            unit: 'refs',
        });
    }
    expect(failure(() => runtimeBy(message('SnakeData')).decodeCell(empty))).toMatchObject({
        reason: 'reference_count',
        path: 'Message.data',
    });
});

it('checks dependent lengths on read and write', () => {
    const rt = runtimeBy('_ n:uint16 data:^(SnakeBytes n) = Packet;');
    const data = { kind: 'Packet', n: 128, data: 'ff'.repeat(128) };
    const cell = rt.encodeCell(data);
    expect(sizes(cell.refs[0])).toEqual([127, 1]);
    expect(rt.decodeCell(cell)).toEqual(data);
    for (const n of [127, 129])
        expect(failure(() => rt.encodeCell({ ...data, data: '00'.repeat(n) }))).toMatchObject({
            reason: 'length_mismatch',
            actual: n,
        });
    const overflow = runtimeBy('_ n:uint32 data:^(SnakeBytes (n * 10000000)) = Packet;');
    expect(failure(() => overflow.encodeCell({ ...data, n: 1000000000 }))).toEqual({
        reason: 'invalid_length',
        path: 'Packet.data',
        type: 'SnakeBytes',
    });
    expect(
        failure(() => overflow.decodeCell(beginCell().storeUint(1000000000, 32).storeRef(empty).endCell())),
    ).toMatchObject({ reason: 'invalid_length' });
});

it.each([1, 7, 8])('starts at bit %i without padding', (width) => {
    const data = { kind: 'Message', flag: 1, data: 'ef'.repeat(127) };
    const schema = '_ flag:uint' + width + ' data:(SnakeBytes 127) = Message;';
    const rt = runtimeBy(schema);
    if (width === 8)
        expect(failure(() => rt.encodeCell(data))).toMatchObject({
            reason: 'insufficient_capacity',
            expected: 127,
            actual: 126,
            unit: 'bytes',
        });
    else {
        const c = rt.encodeCell(data);
        expect(c.bits.length).toBe(width + 1016);
        expect(rt.decodeCell(c)).toEqual(data);
    }
    const ref = runtimeBy(schema.replace('data:', 'data:^'));
    expect(ref.decodeCell(ref.encodeCell(data))).toEqual(data);
});

it('uses an empty first fragment when no whole byte fits and checks available references', () => {
    const rt = runtimeBy('_ prefix:bits1016 data:SnakeData = Message;');
    const value = { ...input('ff'), prefix: beginCell().storeBuffer(Buffer.alloc(127)).endCell().bits };
    const c = rt.encodeCell(value);
    expect(c.bits.length).toBe(1016);
    expect(rt.decodeCell(c).data).toBe('ff');
    const full = runtimeBy('_ a:^Cell b:^Cell c:^Cell d:^Cell data:SnakeData = Message;');
    expect(
        failure(() => full.encodeCell({ ...input('ff'.repeat(128)), a: empty, b: empty, c: empty, d: empty })),
    ).toMatchObject({ reason: 'insufficient_capacity', unit: 'refs' });
});

it.each(['SnakeData', '(SnakeBytes 128)'])('limits %s before reading the next cell', (type) => {
    const rt = runtimeBy(message(type), { maxSnakeDepth: 1 });
    const data = input('ff'.repeat(128));
    const cell = runtimeBy(message(type)).encodeCell(data);
    expect(failure(() => rt.decodeCell(cell), DecodeLimitError)).toMatchObject({ reason: 'depth_limit', actual: 2 });
    expect(failure(() => rt.encodeCell(data))).toMatchObject({ reason: 'depth_limit', actual: 2 });
    const short = runtimeBy(message(type.replace('128', '127')), { maxSnakeDepth: 1 });
    const v = input('ff'.repeat(127));
    expect(short.decodeCell(short.encodeCell(v))).toEqual(v);
});

it('limits empty continuations and checks depth before allocating a hex buffer', () => {
    const rt = runtimeBy(message('SnakeData'), { maxSnakeDepth: 1 });
    expect(failure(() => rt.decodeCell(wrap(wrap(empty))), DecodeLimitError)).toMatchObject({ reason: 'depth_limit' });
    const hex = 'ff'.repeat(4096);
    const from = jest.spyOn(Buffer, 'from');
    try {
        expect(failure(() => rt.encodeCell(input(hex)))).toMatchObject({ reason: 'depth_limit', actual: 33 });
        expect(from).not.toHaveBeenCalledWith(hex, 'hex');
    } finally {
        from.mockRestore();
    }
});

it('accepts byte views and either hex case in both formats', () => {
    const source = Uint8Array.of(1, 0, 255, 128, 2);
    for (const snakeFormat of [undefined, 'hex', 'uint8array'] as const) {
        const rt = runtimeBy(message('(SnakeBytes 3)'), { snakeFormat });
        const cell = rt.encodeCell(input('00FF80'));
        for (const v of ['00ff80', source.subarray(1, 4), Buffer.from([0, 255, 128])])
            expect(rt.encodeCell(input(v)).equals(cell)).toBe(true);
        expect(rt.decodeCell(cell).data).toStrictEqual(
            snakeFormat === 'uint8array' ? Uint8Array.of(0, 255, 128) : '00ff80',
        );
    }
    expect(source).toEqual(Uint8Array.of(1, 0, 255, 128, 2));
    expect(() => runtimeBy(message('SnakeData'), { snakeFormat: 'base64' as 'hex' })).toThrow(TLBSchemaError);
});

it('returns independent byte arrays even for a shared referenced cell', () => {
    const rt = runtimeBy('_ a:^SnakeData b:^(SnakeBytes 1) = Pair;', { snakeFormat: 'uint8array' });
    const c = beginCell().storeUint(255, 8).endCell();
    const pair = beginCell().storeRef(c).storeRef(c).endCell();
    const data = rt.decodeCell(pair);
    (data.a as Uint8Array)[0] = 0;
    expect(data.b).toStrictEqual(Uint8Array.of(255));
    expect(c.beginParse().loadUint(8)).toBe(255);
});

it('rejects invalid binary inputs without coercing them', () => {
    const rt = runtimeBy(message('SnakeData'));
    for (const value of ['f', '0x00', 'ab cd', 'zz', 'ff\n', 'ff\r\n', null, undefined, [1], { 0: 1 }]) {
        expect(failure(() => rt.encodeCell(input(value)))).toEqual({
            reason: typeof value === 'string' ? 'invalid_hex' : 'invalid_value',
            path: 'Message.data',
            type: 'SnakeData',
        });
    }
    expect(rt.encodeCell(input(new Uint8Array())).equals(wrap(empty))).toBe(true);
});

it('decodes UTF-8 across fragments only for text', () => {
    const c = wrap(
        beginCell()
            .storeBuffer(Buffer.from('a'.repeat(126) + '€').subarray(0, 127))
            .storeRef(beginCell().storeUint(0x82ac, 16).endCell())
            .endCell(),
    );
    expect(runtimeBy(message('SnakeString')).decodeCell(c).data).toBe('a'.repeat(126) + '€');
    for (const type of ['SnakeData', '(SnakeBytes 129)'])
        expect(runtimeBy(message(type)).decodeCell(c).data).toBe('61'.repeat(126) + 'e282ac');
});

it.each(['SnakeData', 'SnakeBytes'])('resolves a declared %s before the builtin in either order', (name) => {
    const decl = '_ value:uint8 = ' + name + ';';
    const field = message(name);
    for (const schema of [decl + field, field + decl]) {
        const rt = runtimeBy(schema, { snakeFormat: 'uint8array' });
        const c = wrap(beginCell().storeUint(42, 8).endCell());
        const value = rt.decodeCell(c, { rootType: 'Message', exact: true });
        expect(value.data).toEqual({ kind: name, value: 42 });
        expect(rt.encodeCell(value).equals(c)).toBe(true);
        expect(rt.toTypeScript()).toContain('data: ' + name + ';');
        expect(JSON.stringify(rt.toJSONSchema())).not.toContain('x-tlb-snake');
        expect(() => runtimeBy(decl + message('(' + name + ' 3)'))).toThrow(TLBSchemaError);
        expect(() => runtimeBy(decl + '_ data:' + name + ' n:uint8 = Tail;')).not.toThrow();
    }
});

it('preserves the TEP-64 output parameter and the existing unresolved bn diagnostic', () => {
    const rt = runtimeBy(`
        tail#_ {bn:#} b:(bits bn) = SnakeData ~0;
        cons#_ {bn:#} {n:#} b:(bits bn) next:^(SnakeData ~n) = SnakeData ~(n + 1);
        text#_ {n:#} data:(SnakeData ~n) = Text;`);
    expect(() => rt.decodeCell(beginCell().storeUint(42, 8).endCell())).toThrow(/Variable bn is not defined/);
});

it.each([
    '_ data:^(SnakeData 1) = Bad;',
    '_ data:^SnakeBytes = Bad;',
    '_ data:^(SnakeBytes 1 2) = Bad;',
    '_ data:^(SnakeBytes missing) = Bad;',
    '_ data:^(SnakeBytes n) n:uint16 = Bad;',
    '_ data:^(SnakeBytes uint8) = Bad;',
    '_ data:^(SnakeBytes 9007199254740992) = Bad;',
    '_ data:^(SnakeBytes (1000000000 * 1000000000)) = Bad;',
    '_ data:SnakeData flags:uint8 = Bad;',
    '_ data:(SnakeBytes 3) next:^Cell = Bad;',
    '_ ^[ data:SnakeData n:uint8 ] = Bad;',
    '_ items:(2 * SnakeData) = Bad;',
    '_ n:uint8 items:(n * (SnakeBytes 3)) = Bad;',
    '_ n:uint1 data:n?SnakeData flags:uint8 = Bad;',
    '_ {X:Type} v:X = Box X; _ b:(Box SnakeData) n:uint8 = Bad;',
    'a$0 = Inner; b$1 data:SnakeData = Inner; _ item:Inner flags:uint8 = Bad;',
])('rejects invalid binary schema %s', (schema) => {
    expect(() => runtimeBy(schema)).toThrow(TLBSchemaError);
});

it.each([
    '_ data:(0 * SnakeData) n:uint8 = Good;',
    '_ data:((0 * 8) * SnakeData) n:uint8 = Good;',
    '_ data:((1 + 0) * SnakeData) = Good;',
    '_ data:(1 * SnakeData) = Good;',
    '_ data:(2 * ^SnakeData) = Good;',
    '_ data:SnakeData ignored:(0 * uint8) = Good;',
    '_ ^[ data:SnakeData ] n:uint8 = Good;',
    'a$0 = Inner; b$1 data:SnakeData = Inner; _ item:^Inner flags:uint8 = Good;',
])('accepts a bounded cell tail in %s', (schema) => {
    expect(() => runtimeBy(schema)).not.toThrow();
});

it('reports the index of the failed field on read and write and keeps the tagged error', () => {
    const rt = runtimeBy('_ signature:^(SnakeBytes 2) = Item; batch$1 items:(2 * Item) = Batch; _ rest:Cell = Batch;');
    const bad = beginCell().storeBit(1).storeRef(empty).endCell();
    const path = 'Batch.items[0].signature';
    for (const exact of [true, false]) {
        expect(failure(() => rt.decodeCell(bad, { exact }))).toMatchObject({ reason: 'fragment_size', path });
    }
    const value = { kind: 'Batch_batch', items: [{ kind: 'Item', signature: 'cafebabedeadbeef' }] };
    const details = failure(() => rt.encodeCell(value));
    expect(details).toMatchObject({ path, reason: 'length_mismatch' });
    expect(JSON.stringify(details)).not.toContain('cafebabe');
});

it('exports lengths, placements and text independently of the binary output format', () => {
    const schema =
        '_ text:^SnakeString bytes:^SnakeData zero:^(SnakeBytes 0) n:uint16 data:(SnakeBytes (n + 1)) = Message;';
    const rt = runtimeBy(schema, { snakeFormat: 'uint8array' });
    expect(rt.toTypeScript()).toContain('text: string;');
    expect(rt.toTypeScript()).toContain('/** (SnakeBytes (n + 1)) */\n    data: Uint8Array;');
    expect(runtimeBy(schema).toTypeScript()).toContain('data: string;');
    const fields = rt.toJSONSchema().definitions!.Message.properties!;
    expect(fields.text['x-tlb-snake']).toEqual({ kind: 'SnakeString', placement: 'ref' });
    expect(fields.bytes['x-tlb-snake']).toEqual({ kind: 'SnakeData', placement: 'ref', unit: 'bytes' });
    expect(fields.zero).toMatchObject({
        minLength: 0,
        maxLength: 0,
        'x-tlb-snake': { kind: 'SnakeBytes', placement: 'ref', unit: 'bytes', length: 0 },
    });
    expect(fields.data.description).toBe('(SnakeBytes (n + 1))');
    expect(fields.data.minLength).toBeUndefined();
    expect(fields.data.maxLength).toBeUndefined();
    expect(fields.data['x-tlb-snake']).toEqual({
        kind: 'SnakeBytes',
        placement: 'inline',
        unit: 'bytes',
        length: {
            kind: 'TLBBinaryOp',
            operation: '+',
            left: { kind: 'TLBVarExpr', x: 'n' },
            right: { kind: 'TLBNumberExpr', n: 1 },
        },
    });
});

it('exposes array items and validates nested hex values through the public JSON Schema', () => {
    const rt = runtimeBy('_ chunks:(2 * ^(SnakeBytes 1)) = Item; _ items:(2 * Item) = Batch;', {
        snakeFormat: 'uint8array',
    });
    const schema = rt.toJSONSchema();
    const item = schema.definitions!.Item.properties!.chunks.items!;
    expect(item['x-tlb-snake']).toEqual({ kind: 'SnakeBytes', placement: 'ref', unit: 'bytes', length: 1 });
    expect(item).toMatchObject({ pattern: '^(?:[0-9a-fA-F]{2})*$', minLength: 2, maxLength: 2 });
    const validate = new Ajv().compile(schema);
    const batch = (hex: string) => ({ kind: 'Batch', items: Array(2).fill({ kind: 'Item', chunks: [hex, '00'] }) });
    expect(validate(batch('FF'))).toBe(true);
    for (const invalid of ['f', 'abcd', 'gg', 'ff\n']) expect(validate(batch(invalid))).toBe(false);
    expect(rt.toTypeScript()).toContain('chunks: Array<Uint8Array>');
});

it('resolves bound lengths in the schema and codec', () => {
    const rt = runtimeBy('_ {n:#} data:^(SnakeBytes (n + 1)) = Blob n; _ v:(Blob 2) = Message;');
    const value = { kind: 'Message', v: { kind: 'Blob', data: '00ff80' } };
    expect(rt.decodeCell(rt.encodeCell(value))).toMatchObject(value);
    expect(rt.toJSONSchema().definitions!.Blob_2.properties!.data).toMatchObject({
        minLength: 6,
        maxLength: 6,
        'x-tlb-snake': { length: 3 },
    });
});

it('applies the 1000-cell default only to binary fields and accepts a higher explicit limit', () => {
    const bytes = 'ff'.repeat(127000 + 1);
    const rt = runtimeBy(message('SnakeData'));
    const large = runtimeBy(message('SnakeData'), { maxSnakeDepth: 1001 });
    const cell = large.encodeCell(input(bytes));
    expect(failure(() => rt.encodeCell(input(bytes)))).toMatchObject({
        reason: 'depth_limit',
        expected: 1000,
        actual: 1001,
    });
    expect(failure(() => rt.decodeCell(cell), DecodeLimitError)).toMatchObject({
        reason: 'depth_limit',
        expected: 1000,
        actual: 1001,
    });
    expect(large.decodeCell(cell).data).toBe(bytes);
});

it('does not truncate large constants or infer absent length parameters from input', () => {
    const huge = runtimeBy(message('(SnakeBytes 4294967296)'));
    expect(failure(() => huge.encodeCell(input('')))).toMatchObject({
        reason: 'length_mismatch',
        expected: 4294967296,
    });
    expect(failure(() => huge.decodeCell(wrap(empty)), DecodeLimitError)).toMatchObject({
        reason: 'depth_limit',
        actual: Math.ceil(4294967296 / 127),
    });
    const generic = runtimeBy('_ {n:#} data:^(SnakeBytes n) = Message n;');
    expect(failure(() => generic.encodeCell(input('ff')))).toMatchObject({ reason: 'invalid_length' });
});

it('preserves canonical layout for repeated references and an empty inline tail', () => {
    const rt = runtimeBy('_ items:(2 * ^SnakeData) data:(SnakeBytes 0) = Batch;');
    const data = { kind: 'Batch', items: ['00ff', 'aa'], data: '' };
    const c = rt.encodeCell(data);
    expect(c.bits.length).toBe(0);
    expect(c.refs).toHaveLength(2);
    expect(rt.decodeCell(c, { exact: true })).toEqual(data);
});

const library = beginCell().storeUint(2, 8).storeUint(0, 256).endCell({ exotic: true });

it.each([true, false])('reports exotic binary fragments with exact=%s', (exact) => {
    const chain = beginCell().storeBuffer(Buffer.alloc(127)).storeRef(library).endCell();
    for (const [index, child] of [library, chain].entries()) {
        for (const type of ['SnakeData', 'SnakeBytes']) {
            const field = type === 'SnakeData' ? type : '(SnakeBytes ' + (index ? 160 : 33) + ')';
            const runtime = runtimeBy(message(field));
            expect(failure(() => runtime.decodeCell(wrap(child), { exact }))).toEqual({
                path: 'Message.data',
                type,
                reason: 'exotic_cell',
                cellIndex: index + 1,
            });
        }
    }
});

it('preserves an opaque exotic reference', () => {
    const runtime = runtimeBy(message('Cell'));
    const cell = wrap(library);
    const decoded = runtime.decodeCell(cell, { exact: true });
    expect(decoded.data).toBe(library);
    expect(runtime.encodeCell(decoded).equals(cell)).toBe(true);
});

it('validates a single byte with strict Ajv 8 and registered TL-B annotations', () => {
    const ajv = new Ajv8({ strict: true });
    for (const keyword of ['x-tlb-snake', 'x-tlb-type']) ajv.addKeyword({ keyword, valid: true });
    const validate = ajv.compile(runtimeBy(message('(SnakeBytes 1)')).toJSONSchema());
    expect(validate(input('FF'))).toBe(true);
    for (const data of ['f', 'abcd', 'gg', 'ff\n']) expect(validate(input(data))).toBe(false);
    const mixed = runtimeBy('_ hash:uint256 data:^SnakeData = Mixed;');
    expect(ajv.compile(mixed.toJSONSchema())({ kind: 'Mixed', hash: '1', data: 'FF' })).toBe(true);
});
