import { Solution } from '#tools/solution.js';

export default function solve({ lines, rawData }) {
    const knownPoints = new Map([
        [1, [47, 30]],
        [2, [29, 59]],
        [3, [56, 35]],
    ]);
    const connections = new Map();
    let distanceCache = new Map();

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
                connections: corner[1],
            };
        });

    // Find distance between corners
    const cornerDistances = new Set();
    for (let i = 0; i < corners.length; i++) {
        const cornerAKey = corners[i].key;
        for (let j = i + 1; j < corners.length; j++) {
            const cornerBKey = corners[j].key;
            const distance = traverse(cornerAKey, cornerBKey);

            let fromA = distanceCache.get(cornerAKey) || new Map();
            fromA.set(cornerBKey, distance);
            distanceCache.set(cornerAKey, fromA);

            let fromB = distanceCache.get(cornerBKey) || new Map();
            fromB.set(cornerAKey, distance);
            distanceCache.set(cornerBKey, fromB);

            cornerDistances.add(distance);
        }
    }

    // Find length and diagonal of grid
    const sideLength = Math.min(...cornerDistances);
    const diagonalLength = 2 * sideLength;

    // Find manhattan distances from each corner to each known point, each corner to 2026, and each known point to 2026
    const START = 2026;
    const goalLights = [1, 2, 3];

    corners.forEach((corner) => {
        for (const light of goalLights) {
            const distance = traverse(corner.key, light);

            const lightDistances = distanceCache.get(light) || new Map();
            lightDistances.set(corner.key, distance);
            distanceCache.set(light, lightDistances);

            const cornerDistances = distanceCache.get(corner.key) || new Map();
            cornerDistances.set(light, distance);
            distanceCache.set(corner.key, cornerDistances);

            const distance2026 = traverse(START, light);

            lightDistances.set(START, distance2026);

            const distances2026 = distanceCache.get(START) || new Map();
            distances2026.set(light, distance2026);
            distanceCache.set(START, distances2026);
        }

        const distance = traverse(START, corner.key);

        const cornerDistances = distanceCache.get(corner.key) || new Map();
        cornerDistances.set(START, distance);
        distanceCache.set(corner.key, cornerDistances);

        const distances2026 = distanceCache.get(START) || new Map();
        distances2026.set(corner.key, distance);
        distanceCache.set(START, distances2026);
    });

    const distancesFromKnownPointsTo2026 = [...distanceCache.get(START)]
        .sort((a, b) => {
            const idAKnown = a[0] <= 3;
            const idBKnown = b[0] <= 3;

            if (idAKnown && !idBKnown) {
                return -1;
            }

            if (idBKnown && !idAKnown) {
                return 1;
            }

            return a[1] - b[1];
        })
        .filter((el) => el[0] <= 3);

    // Get possible points for each corner based on manhattan distance between them and lights with known coordinates
    corners.forEach((corner) => {
        let potentialPoints;
        distancesFromKnownPointsTo2026.forEach(([key, distance]) => {
            potentialPoints = getPossiblePointsForKey(corner.key, key, potentialPoints);
        });

        corner.potentialPoints = potentialPoints;
    });

    // Further narrow possible corner point combinations by comparing distance between all potential corner points
    // to previously calculcated sides of the square. In at least my input, this filters down to one option per corner
    let changed = true;

    while (changed) {
        changed = false;

        for (let cornerA of corners) {
            const beforeCount = cornerA.potentialPoints.length;

            cornerA.potentialPoints = cornerA.potentialPoints.filter((point) => {
                for (let cornerB of corners) {
                    if (cornerA.key === cornerB.key) {
                        continue;
                    }

                    const distanceBetweenCorners = distanceCache.get(cornerA.key).get(cornerB.key);

                    const validMatches = eliminatePointsNotAtManhattanDistance(
                        point,
                        distanceBetweenCorners,
                        cornerB.potentialPoints,
                    );

                    // If this point has no valid partner in cornerB, eliminate it
                    if (validMatches.length === 0) {
                        return false;
                    }
                }

                return true;
            });

            if (cornerA.potentialPoints.length < beforeCount) {
                changed = true;
            }
        }
    }

    // Get possible points for START based on manhattan distance to lights with known coordinates
    let potentialPoints;
    distancesFromKnownPointsTo2026.forEach(([key, distance]) => {
        potentialPoints = getPossiblePointsForKey(START, key, potentialPoints);
    });

    // Further filter potential START locations by manhattan distance between the known corner points and START
    corners.forEach((corner) => {
        potentialPoints = eliminatePointsNotAtManhattanDistance(
            corner.potentialPoints[0],
            distanceCache.get(START).get(corner.key),
            potentialPoints,
        );
    });

    const answer = potentialPoints[0].toString();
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

    function getPointsAtManhattanDistance(x, y, distance) {
        if (distance === 0) {
            return [[x, y]];
        }

        const points = [];

        for (let dx = -distance; dx <= distance; dx++) {
            const dy = distance - Math.abs(dx);
            points.push([x + dx, y + dy]);

            if (dy !== 0) {
                points.push([x + dx, y - dy]);
            }
        }

        return points;
    }

    function getPossiblePointsForKey(key, knownKey, potentialPoints) {
        const distance = distanceCache.get(key).get(knownKey);
        const coordinates = knownPoints.get(knownKey);

        if (!potentialPoints) {
            return getPointsAtManhattanDistance(coordinates[0], coordinates[1], distance);
        }

        return eliminatePointsNotAtManhattanDistance(coordinates, distance, potentialPoints);
    }

    function eliminatePointsNotAtManhattanDistance(coordinates, distance, potentialPoints) {
        return potentialPoints.filter((point) => {
            const manhattanDistance =
                Math.abs(point[1] - coordinates[1]) + Math.abs(point[0] - coordinates[0]);
            return manhattanDistance === distance;
        });
    }
}
