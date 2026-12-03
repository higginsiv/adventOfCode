import { Solution } from '#tools/solution.js';

export default function solve({ lines, rawData }) {
    const GROUND = '.';
    const TREE = '#';

    lines = lines.map((line) => line.split(''));

    let trees = new Map();
    for (let i = 0; i < lines.length; i++) {
        for (let j = 0; j < lines[i].length; j++) {
            const current = lines[i][j];
            if (current === TREE) {
                let treesOnRow = trees.get(i) || [];
                treesOnRow.push(j);
                trees.set(i, treesOnRow);
            }
        }
    }

    let squares = 0;
    for (const [row, cols] of trees) {
        for (let i = 0; i < cols.length; i++) {
            for (let j = i + 1; j < cols.length; j++) {
                const tree1 = cols[i];
                const tree2 = cols[j];
                const length = tree2 - tree1;

                const siblingRow = row + length;
                const siblingCols = trees.get(siblingRow);

                if (!siblingCols) {
                    continue;
                }
                if (siblingCols.includes(tree1) && siblingCols.includes(tree2)) {
                    squares++;
                }
            }
        }
    }
    const answer = squares;
    return new Solution(answer);
}
