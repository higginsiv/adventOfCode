import { Solution } from '#tools/solution.js';

export default function solve({ lines, rawData }) {
    const GROUND = '.';
    const TREE = '#';

    lines = lines.map((line) => line.split(''));

    let trees = [];
    for (let i = 0; i < lines.length; i++) {
        for (let j = 0; j < lines[i].length; j++) {
            const current = lines[i][j];
            if (current === TREE) {
                trees.push([i, j]);
            }
        }
    }

    let squares = 0;

    for (let i = 0; i < trees.length; i++) {
        const p1 = trees[i];
        for (let j = i + 1; j < trees.length; j++) {
            const p2 = trees[j];
            const deltaY = p2[1] - p1[1];
            const deltaX = p2[0] - p1[0];

            // Possible Square 1
            const p3a = [p2[0] - deltaY, p2[1] + deltaX];
            const p4a = [p1[0] - deltaY, p1[1] + deltaX];

            if (
                isPointInBounds(p3a) &&
                isPointInBounds(p4a) &&
                lines[p3a[0]][p3a[1]] === TREE &&
                lines[p4a[0]][p4a[1]] === TREE
            ) {
                squares++;
            }

            // Possible Square 2
            const p3b = [p2[0] + deltaY, p2[1] - deltaX];
            const p4b = [p1[0] + deltaY, p1[1] - deltaX];

            if (
                isPointInBounds(p3b) &&
                isPointInBounds(p4b) &&
                lines[p3b[0]][p3b[1]] === TREE &&
                lines[p4b[0]][p4b[1]] === TREE
            ) {
                squares++;
            }
        }
    }

    const answer = squares / 4; // Since we don't dedupe squares while finding them we need to at the end
    return new Solution(answer);

    function isPointInBounds(p) {
        return p[0] >= 0 && p[0] < lines.length && p[1] >= 0 && p[1] < lines[0].length;
    }
}
