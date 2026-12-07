import { Solution } from '#tools/solution.js';
import { init } from 'z3-solver';

export default async function solve({ lines, rawData }) {
    const GOAL = 'X';
    const { Context, em } = await init();
    const { Solver, Real } = new Context('main');

    const solver = new Solver();
    const nodes = new Map();

    function getNode(key) {
        if (!nodes.has(key)) {
            nodes.set(key, {
                x: Real.const(`${key}_x`),
                y: Real.const(`${key}_y`),
            });
        }
        return nodes.get(key);
    }

    lines.forEach((line) => {
        const parts = line.trim().split(' ');
        const key = parts[0];
        const node = getNode(key);

        if (parts.includes('at')) {
            const [x, y] = parts[3].split(',').map(Number);
            solver.add(node.x.eq(x));
            solver.add(node.y.eq(y));
        } else if (parts.includes('between')) {
            const startNode = getNode(parts[3]);
            const endNode = getNode(parts[5]);

            // 2 * mid = start + end (avoids integer division issues)
            solver.add(node.x.mul(2).eq(startNode.x.add(endNode.x)));
            solver.add(node.y.mul(2).eq(startNode.y.add(endNode.y)));
        } else if (parts.includes('from')) {
            const [dx, dy] = parts[2].split(',').map(Number);
            const fromNode = getNode(parts[4]);

            solver.add(node.x.eq(fromNode.x.add(dx)));
            solver.add(node.y.eq(fromNode.y.add(dy)));
        }
    });

    const result = await solver.check();
    if (result !== 'sat') {
        em.PThread.terminateAllThreads();
        throw new Error(`Solver returned: ${result}`);
    }

    const model = solver.model();
    const goalNode = getNode(GOAL);
    const x = model.eval(goalNode.x).asNumber();
    const y = model.eval(goalNode.y).asNumber();

    em.PThread.terminateAllThreads();

    return new Solution(`${x},${y}`);
}
