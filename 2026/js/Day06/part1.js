import { Solution } from '#tools/solution.js';

export default function solve({ lines, rawData }) {
    const connections = new Map();

    // Build connection map
    lines.forEach((line) => {
        let [start, end] = line.split('-');
        const ends = end.split(',');

        start = Number(start);

        ends.forEach((end) => {
            end = Number(end);
            let startToEnd = connections.get(start) || [];
            if (!startToEnd.includes(end)) {
                startToEnd.push(end);
            }
            connections.set(start, startToEnd);

            let endToStart = connections.get(end) || [];
            if (!endToStart.includes(start)) {
                endToStart.push(start);
            }
            connections.set(end, endToStart);
        });
    });

    // Find Corners
    const corners = [...connections]
        .filter(([start, ends]) => {
            return ends.length === 2;
        })
        .map((corner) => {
            return {
                key: corner[0],
                connections: corner[1]
            };
        });

    // Traverse until finding spot equidistant to all corners
    let answer;
    for (const key of connections.keys()) {
        const distances = new Set();
        let failed = false;
        for (const corner of corners) {
            const distance = traverse(key, corner.key);
            distances.add(distance);
            if (distances.size > 1) {
                failed = true;
                break;
            }
        }

        if (!failed) {
            answer = key;
            break;
        }
    }

    return new Solution(answer);

    function traverse(start, end) {
        let queue = [{ key: start, steps: 0 }];
        let visited = new Set();

        while (queue.length > 0) {
            const current = queue.shift();

            if (end === current.key) {
                return current.steps;
            }

            if (visited.has(current.key)) {
                continue;
            }

            visited.add(current.key);

            const neighbors = connections.get(current.key);

            neighbors.forEach((neighbor) => {
                if (!visited.has(neighbor)) {
                    queue.push({ key: neighbor, steps: current.steps + 1 });
                }
            });
        }
    }
}
