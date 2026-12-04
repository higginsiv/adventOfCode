import { Solution } from '#tools/solution.js';
import { EOL } from 'os';

export default function solve({ lines, rawData }) {
    const WILD = '?';

    let line = rawData.replaceAll(EOL, '');
    let size = 1;
    let solved = false;

    while (!solved) {
        solved = true;
        for (let i = 0; i < size; i++) {
            let expected = line[i];
            let invalid = false;
            for (let j = i; j < line.length; j += size) {
                const char = line[j];
                if (char === WILD) {
                    continue;
                }

                if (expected === WILD && char !== WILD) {
                    expected = char;
                    continue;
                }

                if (expected !== char) {
                    invalid = true;
                    break;
                }
            }

            if (invalid) {
                solved = false;
                size++;
                break;
            }
        }
    }
    const answer = size;
    return new Solution(answer);
}
