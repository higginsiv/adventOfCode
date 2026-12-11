import { Solution } from '#tools/solution.js';

export default function solve({ lines, rawData }) {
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

    const answer = calculate(2026, lines);
    return new Solution(answer);

    function calculate(start, lines) {
        return lines.reduce((accumulator, current) => {
            const { value, operation, condValue, condOperation } = current;

            if (condOperation === '>' && accumulator <= condValue) {
                return accumulator;
            }

            if (condOperation === '<' && accumulator >= condValue) {
                return accumulator;
            }

            if (operation === '+') {
                return accumulator + value;
            }

            if (operation === '-') {
                return value - accumulator;
            }
        }, start);
    }
}
