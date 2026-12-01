import { getInputForFunction } from '#tools/fileReader.js';
import { default as part1 } from '../part1.js';
import { default as part2 } from '../part2.js';

const data = getInputForFunction('2026', '01');

describe(`2026 Day 01`, () => {
    test('Part 1', () => {
        expect(part1(data).value).toBe(134626765);
    });

    test('Part 2', () => {
        expect(part2(data).value).toBe(220355787);
    });
});