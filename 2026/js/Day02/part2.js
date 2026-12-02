import { Solution } from '#tools/solution.js';

export default function solve({ lines, rawData }) {
    const START = 'r';
    const order = new Map([
        ['r', 0],
        ['o', 1],
        ['y', 2],
        ['g', 3],
        ['b', 4],
        ['v', 5],
    ]);
    const stops = ['r', 'o', 'y', 'g', 'b', 'v'];
    const stopFrequency = new Map();
    rawData.split('').forEach(stop => {
        let total = stopFrequency.get(stop) || 0;
        stopFrequency.set(stop, total + 1);
    });

    let curr = START;
    let distance = 0;
    let found = true;
    while (found) {
        found = false;
        let index = order.get(curr);
        for (let i = 0; i < order.size; i++) {
            let nextIndex = index - i;
            if (nextIndex < 0) {
                nextIndex = order.size + nextIndex;
            }
            let next = stops[nextIndex];
            if (stopFrequency.get(next) > 0) {
                stopFrequency.set(next, stopFrequency.get(next) - 1);
                distance += getDistance(curr, next)
                found = true;
                curr = next;
                break;
            }
        }
    }

    return new Solution(distance);

    function getDistance(start, end) {
        if (start === end) {
            return order.size;
        }

        let distance = order.get(end) - order.get(start);
        if (distance < 0) {
            distance += order.size;
        }
        return distance;
    }
}
