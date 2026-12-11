import { Solution } from '#tools/solution.js';

export default function solve({ lines, rawData }) {
    class Range {
        constructor(start, end) {
            this.start = start;
            this.end = end;
        }
    }

    lines = lines.map((line) => {
        const toReturn = {};
        line = line.replace('acc = ', '');
        const [instruction, conditional] = line.split(' if acc ');

        toReturn.value = Number(instruction.match(/-?\d+/)?.[0]);

        if (instruction.includes('+')) {
            toReturn.operation = '+';
        } else {
            toReturn.operation = '-';
        }

        if (conditional) {
            toReturn.condValue = Number(conditional.match(/-?\d+/)?.[0]);

            if (conditional.includes('>')) {
                toReturn.condOperation = '>';
            } else {
                toReturn.condOperation = '<';
            }
        }
        return toReturn;
    });
    lines = lines.reverse();

    const ranges = calcRanges(2026);
    const answer = ranges.reduce((total, r) => total + (r.end - r.start + 1), 0);
    return new Solution(answer);

    function calcRanges(goal) {
        let ranges = [new Range(goal, goal)];

        for (const line of lines) {
            const { value, operation, condValue, condOperation } = line;
            const nextRanges = [];

            for (const { start, end } of ranges) {
                const newStart = operation === '+' ? start - value : value - end;
                const newEnd = operation === '+' ? end - value : value - start;

                if (!condOperation) {
                    nextRanges.push(new Range(newStart, newEnd));
                } else if (condOperation === '>') {
                    const metStart = Math.max(newStart, condValue + 1);
                    if (metStart <= newEnd) {
                        nextRanges.push(new Range(metStart, newEnd));
                    }

                    const unmetEnd = Math.min(end, condValue);
                    if (start <= unmetEnd) {
                        nextRanges.push(new Range(start, unmetEnd));
                    }
                } else if (condOperation === '<') {
                    const metEnd = Math.min(newEnd, condValue - 1);
                    if (newStart <= metEnd) {
                        nextRanges.push(new Range(newStart, metEnd));
                    }

                    const unmetStart = Math.max(start, condValue);
                    if (unmetStart <= end) {
                        nextRanges.push(new Range(unmetStart, end));
                    }
                }
            }

            ranges = mergeRanges(nextRanges);
        }

        return ranges;
    }

    function mergeRanges(ranges) {
        if (ranges.length <= 1) {
            return ranges;
        }

        ranges.sort((a, b) => a.start - b.start);
        const merged = [ranges[0]];

        for (let i = 1; i < ranges.length; i++) {
            const prev = merged[merged.length - 1];
            const curr = ranges[i];

            if (curr.start <= prev.end + 1) {
                prev.end = Math.max(prev.end, curr.end);
            } else {
                merged.push(curr);
            }
        }

        return merged;
    }
}
