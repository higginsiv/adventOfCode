import { getInputForFunction } from '#tools/fileReader.js';
import { default as part1 } from '../part1.js';
import { default as part2 } from '../part2.js';

const data = getInputForFunction('2026', '07');

describe(`2026 Day 07`, () => {
    test('Part 1', () => {
        expect(part1(data).value).toBe('16570,19483');
    });

    test('Part 2', async () => {
        const result = await part2(data);
        expect(result.value).toBe(`19764,17662`);
    }, 15000);
});
