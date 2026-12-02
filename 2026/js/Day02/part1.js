import { Solution } from '#tools/solution.js';

export default function solve({ lines, rawData }) {
    const START = 'r';
    const order = new Map([
        ['r', 1],
        ['o', 2],
        ['y', 3],
        ['g', 4],
        ['b', 5],
        ['v', 6],
    ]);
    const answer = rawData.split('').reduce((total, curr, index, arr) => {
        if (index === 0) {
            return getDistance(START, curr);
        }
        return total + getDistance(arr[index - 1], curr);
    }, 0);
    return new Solution(answer);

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
