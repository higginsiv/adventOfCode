import { Solution } from '#tools/solution.js';

export default function solve({ lines, rawData }) {
    const allIds = lines.map((x) => parseInt(x));
    const ids = new Map();
    allIds.forEach((id) => {
        const current = ids.get(id) || 0;
        ids.set(id, current + 1);
    });
    const answer = [...ids]
        .sort((a, b) => {
            return a[1] - b[1];
        })
        .slice(0, 3)
        .reduce((total, [key, value]) => {
            return total * key;
        }, 1);
    return new Solution(answer);
}
