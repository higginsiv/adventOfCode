import { Solution } from '#tools/solution.js';
import { EOL } from 'os';
import PriorityQueue from '#tools/queue.js';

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
        const safeSpots = findType(region, SAFE);

        const shortestDistances = findShortestDistanceFromAllPoints(safeSpots, region);

        const robots = findType(region, ROBOT);

        const totalDistance = traverseAStar(robots, region, shortestDistances);

        return total * totalDistance;
    }, 1);

    return new Solution(answer);

    function findType(region, type) {
        const units = [];

        for (let i = 0; i < region.length; i++) {
            for (let j = 0; j < region[0].length; j++) {
                if (region[i][j] === type) {
                    units.push([i, j]);
                }
            }
        }

        return units;
    }

    function traverseAStar(robots, region, shortestDistances) {
        function compare(a, b) {
            return a[2] - b[2] || b[1] - a[1];
        }

        const DIRS = [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
        ];

        const rows = region.length;
        const cols = region[0].length;
        const visited = new Set();

        const queue = new PriorityQueue(
            [[robots, 0, calculateH(robots, shortestDistances)]],
            compare,
        );

        while (queue.isNotEmpty()) {
            const [currentRobots, dist] = queue.next();

            const currentKey = getVisitedKey(currentRobots);
            if (visited.has(currentKey)) {
                continue;
            }
            visited.add(currentKey);

            let allSafe = true;
            for (const [row, col] of currentRobots) {
                if (region[row][col] !== SAFE) {
                    allSafe = false;
                    break;
                }
            }

            if (allSafe) {
                return dist;
            }

            for (const [dr, dc] of DIRS) {
                const newRobots = [];
                for (const [row, col] of currentRobots) {
                    const newRow = row + dr;
                    const newCol = col + dc;

                    if (
                        newRow >= 0 &&
                        newRow < rows &&
                        newCol >= 0 &&
                        newCol < cols &&
                        region[newRow][newCol] !== CRYSTAL
                    ) {
                        newRobots.push([newRow, newCol]);
                    } else {
                        newRobots.push([row, col]);
                    }
                }

                const newKey = getVisitedKey(newRobots);
                if (!visited.has(newKey)) {
                    const h = calculateH(newRobots, shortestDistances);
                    queue.insert([newRobots, dist + 1, dist + 1 + h]);
                }
            }
        }
        return false;
    }

    function calculateH(robots, shortestDistances) {
        return robots.reduce((best, robot) => {
            const distance = shortestDistances[robot[0]][robot[1]];
            return Math.max(best, distance);
        }, 0);
    }

    function getVisitedKey(robots) {
        let key = '';
        robots.forEach((robot) => {
            key = `${key}-${robot}`;
        });
        return key;
    }

    function findShortestDistanceFromAllPoints(safeSpots, region) {
        const rows = region.length;
        const cols = region[0].length;
        const shortestDistances = Array.from({ length: rows }, () => Array(cols).fill(-1));

        safeSpots.forEach((safeSpot) => {
            traverseAll(safeSpot, region, shortestDistances);
        });

        return shortestDistances;
    }

    function traverseAll(robot, region, shortestDistances) {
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
        shortestDistances[robot[0]][robot[1]] = 0;
        visited[robot[0]][robot[1]] = true;

        while (queue.length > 0) {
            const [row, col, dist] = queue.shift();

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
                    shortestDistances[newRow][newCol] = dist + 1;
                    visited[newRow][newCol] = true;
                    queue.push([newRow, newCol, dist + 1]);
                }
            }
        }
    }
}
