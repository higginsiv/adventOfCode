import { Solution } from '#tools/solution.js';
import { EOL } from 'os';
export default function solve({ lines, rawData }) {
    const CRYSTAL = '#',
        ROBOT = '@',
        SPACE = '.',
        SAFE = 'S';

    const regions = rawData.split(EOL + EOL).map((gridText) => {
        const grid = gridText.split(EOL).map((lines) => {
            return lines.split('');
        });
        return grid;
    });

    const answer = regions.reduce((total, region) => {
        const robots = findRobots(region);

        const totalDistance = robots.reduce((total, robot) => {
            return total + traverse(robot, region);
        }, 0);

        return total * totalDistance;
    }, 1);

    return new Solution(answer);

    function findRobots(region) {
        const robots = [];

        for (let i = 0; i < region.length; i++) {
            for (let j = 0; j < region[0].length; j++) {
                if (region[i][j] === ROBOT) {
                    robots.push([i, j]);
                }
            }
        }

        return robots;
    }

    function traverse(robot, region) {
        const DIRS = [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
        ];

        const rows = region.length;
        const cols = region[0].length;
        const visited = Array.from({ length: rows }, () => Array(cols).fill(false));

        const queue = [[robot[0], robot[1], 0]];
        visited[robot[0]][robot[1]] = true;

        while (queue.length > 0) {
            const [row, col, dist] = queue.shift();

            if (region[row][col] === SAFE) {
                return dist;
            }

            for (const [dr, dc] of DIRS) {
                const newRow = row + dr;
                const newCol = col + dc;

                if (
                    newRow >= 0 &&
                    newRow < rows &&
                    newCol >= 0 &&
                    newCol < cols &&
                    region[newRow][newCol] !== CRYSTAL &&
                    !visited[newRow][newCol]
                ) {
                    visited[newRow][newCol] = true;
                    queue.push([newRow, newCol, dist + 1]);
                }
            }
        }
        return false;
    }
}
