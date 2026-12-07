import { Solution } from '#tools/solution.js';

export default function solve({ lines, rawData }) {
    const GOAL = 'SHOVEL';
    const connections = new Map();

    lines.forEach((line) => {
        line = line.split(' ');
        const key = line[0];

        if (line.includes('at')) {
            const [x, y] = line[3].split(',').map((el) => Number(el));
            connections.set(key, { key, x, y });
        } else if (line.includes('between')) {
            const start = line[3];
            const end = line[5];
            connections.set(key, { key, start, end });
        } else if (line.includes('from')) {
            const [dx, dy] = line[2].split(',').map((el) => Number(el));
            const from = line[4];
            connections.set(key, { key, dx, dy, from });
        }
    });

    const { x, y } = find(GOAL);
    const answer = `${x},${y}`;
    return new Solution(answer);

    function find(key) {
        let current = connections.get(key);

        if (current.x && current.y) {
            return { x: current.x, y: current.y };
        }

        if (current.start) {
            const startCoordinates = find(current.start);
            const endCoordinates = find(current.end);

            const coordinates = {
                x: (startCoordinates.x + endCoordinates.x) / 2,
                y: (startCoordinates.y + endCoordinates.y) / 2,
            };

            current.x = coordinates.x;
            current.y = coordinates.y;

            return coordinates;
        }

        if (current.from) {
            const fromCoordinate = find(current.from);
            const coordinates = {
                x: fromCoordinate.x + current.dx,
                y: fromCoordinate.y + current.dy,
            };

            current.x = coordinates.x;
            current.y = coordinates.y;

            return coordinates;
        }
    }
}
