import type { Builder, Slice } from '@ton/core';

import { DecodeLimitError, TLBDataError } from './errors';
import type { MathExprEvaluator } from './MathExprEvaluator';
import { storeBytes } from './snake-string';
import type { TLBNamedType } from './types';

type BinarySnake = NonNullable<TLBNamedType['binarySnake']>;
type Unit = 'bytes' | 'bits' | 'refs' | 'cells';
type Issue = 'invalid_hex' | 'invalid_value' | 'invalid_length';
type SizeIssue =
    | 'length_mismatch'
    | 'fragment_size'
    | 'unaligned_bits'
    | 'reference_count'
    | 'insufficient_capacity'
    | 'depth_limit';

export class BinarySnakeError extends TLBDataError {}

export class BinaryField {
    private readonly length?: number;

    constructor(
        private readonly snake: BinarySnake,
        private readonly path: string,
        evaluator: MathExprEvaluator,
        private readonly limit = 1000,
    ) {
        if (snake.kind === 'SnakeBytes') {
            try {
                this.length = evaluator.evaluate(snake.length);
            } catch {
                this.invalid('invalid_length');
            }
            if (this.length < 0) this.invalid('invalid_length');
        }
    }

    private invalid(reason: Issue): never {
        throw new BinarySnakeError(this.path + ' (' + this.snake.kind + '): ' + reason, {
            reason,
            path: this.path,
            type: this.snake.kind,
        });
    }

    private fail(reason: SizeIssue, expected: number, actual: number, unit: Unit, cellIndex?: number): never {
        const details = {
            reason,
            path: this.path,
            type: this.snake.kind,
            expected,
            actual,
            unit,
            ...(cellIndex === undefined ? {} : { cellIndex }),
        };
        const hint = reason === 'insufficient_capacity' && unit === 'bytes' ? '; use ^(SnakeBytes N)' : '';
        const message = `${this.path} (${this.snake.kind}): ${reason}, expected ${expected} ${unit}, got ${actual}${hint}`;
        if (reason === 'depth_limit' && cellIndex !== undefined) throw new DecodeLimitError(message, details);
        throw new BinarySnakeError(message, details);
    }

    private nextSlice(parent: Slice, cellIndex: number): Slice {
        if (!parent.remainingRefs) this.fail('reference_count', 1, 0, 'refs');
        const cell = parent.loadRef();
        if (cell.isExotic) {
            throw new BinarySnakeError(this.path + ': exotic cell at fragment ' + cellIndex, {
                path: this.path,
                type: this.snake.kind,
                reason: 'exotic_cell',
                cellIndex,
            });
        }
        return cell.beginParse();
    }

    readReference(parent: Slice, format?: 'hex' | 'uint8array'): string | Uint8Array {
        return this.read(this.nextSlice(parent, 1), format);
    }

    missingSlot(): never {
        this.fail('insufficient_capacity', 1, 0, 'refs');
    }

    read(slice: Slice, format: 'hex' | 'uint8array' = 'hex'): string | Uint8Array {
        let remaining = this.length;
        if (remaining !== undefined) {
            const cells = Math.max(1, Math.ceil(remaining / 127));
            if (cells > this.limit) this.fail('depth_limit', this.limit, cells, 'cells', this.limit + 1);
        }
        const chunks: Buffer[] = [];
        for (;;) {
            const index = chunks.length + 1;
            const extra = slice.remainingBits % 8;
            if (extra) this.fail('unaligned_bits', 0, extra, 'bits', index);
            const bytes = slice.remainingBits / 8;
            if (remaining !== undefined) {
                const expected = Math.min(127, remaining);
                if (bytes !== expected) this.fail('fragment_size', expected, bytes, 'bytes', index);
                remaining -= bytes;
            }
            const refs = remaining === undefined ? Math.min(slice.remainingRefs, 1) : Number(remaining > 0);
            if (slice.remainingRefs !== refs) this.fail('reference_count', refs, slice.remainingRefs, 'refs', index);
            chunks.push(slice.loadBuffer(bytes));
            if (!refs) break;
            if (index >= this.limit) this.fail('depth_limit', this.limit, index + 1, 'cells', index + 1);
            slice = this.nextSlice(slice, index + 1);
        }
        if (format === 'hex') return Buffer.concat(chunks).toString('hex');
        const result = new Uint8Array(chunks.reduce((size, chunk) => size + chunk.length, 0));
        let offset = 0;
        for (const chunk of chunks) {
            result.set(chunk, offset);
            offset += chunk.length;
        }
        return result;
    }

    write(value: unknown, builder: Builder): void {
        if (typeof value === 'string') {
            if (value.length % 2 || /[^0-9a-fA-F]/.test(value)) this.invalid('invalid_hex');
        } else if (!(value instanceof Uint8Array)) this.invalid('invalid_value');
        const size = typeof value === 'string' ? value.length / 2 : value.byteLength;
        if (this.length !== undefined && size !== this.length) this.fail('length_mismatch', this.length, size, 'bytes');
        const first = Math.floor(builder.availableBits / 8);
        if (this.length !== undefined && first < Math.min(size, 127))
            this.fail('insufficient_capacity', Math.min(size, 127), first, 'bytes', 1);
        if (size > first && !builder.availableRefs) this.fail('insufficient_capacity', 1, 0, 'refs', 1);
        const cells = 1 + Math.ceil(Math.max(0, size - first) / 127);
        if (cells > this.limit) this.fail('depth_limit', this.limit, cells, 'cells');
        storeBytes(typeof value === 'string' ? Buffer.from(value, 'hex') : Buffer.from(value), builder, first);
    }
}
