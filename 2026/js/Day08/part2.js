import { Solution } from '#tools/solution.js';

export default function solve({ lines, rawData }) {
    const OFFSET = 100000000000000;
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

    let cache = new Map();
    let answer = '';
    for (let i = START + OFFSET - 1; i < START + OFFSET + LENGTH - 1; i++) {
        answer += getLetterAtIndex(i);
    }

    return new Solution(answer);

    function getLetterAtIndex(index) {
        if (cache.has(index)) {
            return cache.get(index);
        }

        const { rounds, length } = getRoundsRequired(index);

        if (length <= SEED.length) {
            return SEED[index];
        }

        const letterAtIndex = getLetterAtIndex(rounds - 1 + (length - 1 - index));
        cache.set(index, letterAtIndex);
        return letterAtIndex;
    }

    function getRoundsRequired(goal) {
        goal++;
        // WIP optimize this with equation
        // const rounds2 = Math.floor(-1 + Math.sqrt(1 - 4 * (-2 * (goal - SEED.length))) / 2)
        // console.log( {rounds2, length: SEED.length + (rounds2 * (rounds2 + 1) / 2) });
        let current = SEED.length;
        let inc = 1;
        let rounds = 0;

        while (current < goal) {
            rounds++;
            current += inc;
            inc++
        }
        return {rounds, length: current}
    }
}
