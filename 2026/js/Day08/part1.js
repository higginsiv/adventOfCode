import { Solution } from '#tools/solution.js';

export default function solve({ lines, rawData }) {
    const SEED = lines[0].split(': ')[1];
    const START = Number(lines[1].split(': ')[1]);
    const LENGTH = Number(lines[2].split(': ')[1]);

    let string = SEED;
    let index = 1;

    while (string.length < START + LENGTH) {
        let suffix = '';
        const end = 2 * (index - 1);
        const start = index - 1;
        for (let i = end; i >= start; i--) {
            suffix += string[i];
        }
        string += suffix;
        index++;
    }

    const answer = string.slice(START - 1, START + LENGTH - 1);
    return new Solution(answer);
}
