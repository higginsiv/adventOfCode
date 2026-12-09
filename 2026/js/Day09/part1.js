import { Solution } from '#tools/solution.js';

export default function solve({ lines, rawData }) {
    const HORIZONTAL = '-',
        VERTICAL = '|',
        BOTTOM_RIGHT = 'F',
        BOTTOM_LEFT = '7',
        TOP_RIGHT = 'L',
        TOP_LEFT = 'J',
        DAMAGED = '.',
        WALL = '#',
        OUT_OF_BOUNDS = 0;

    const NORTH = { dx: -1, dy: 0 },
        EAST = { dx: 0, dy: 1 },
        SOUTH = { dx: 1, dy: 0 },
        WEST = { dx: 0, dy: -1 };

    const NEIGHBOR_DELTAS = [NORTH, EAST, SOUTH, WEST];

    const grid = lines.map((line) => {
        return line.split('');
    });

    let toReview = [];
    for (let i = 0; i < grid.length; i++) {
        for (let j = 0; j < grid[0].length; j++) {
            const cell = grid[i][j];
            if (cell === DAMAGED) {
                toReview.push({ x: i, y: j });
            }
        }
    }

    let changed = true;
    while (changed) {
        changed = false;
        let newReview = [];

        while (toReview.length > 0) {
            const current = toReview.pop();
            let startSymbol = getValue(current.x, current.y);
            if (startSymbol !== DAMAGED) {
                continue;
            }

            let neighbors = {};
            neighbors.north = getValueWithDelta(current.x, current.y, NORTH);
            neighbors.east = getValueWithDelta(current.x, current.y, EAST);
            neighbors.south = getValueWithDelta(current.x, current.y, SOUTH);
            neighbors.west = getValueWithDelta(current.x, current.y, WEST);

            const symbol = determineCurrentSymbol(neighbors);

            if (symbol === DAMAGED) {
                newReview.push(current);
            } else {
                grid[current.x][current.y] = symbol;
                changed = true;
            }
        }

        if (changed) {
            toReview = newReview;
        }
    }

    const scoreMap = new Map([
        [VERTICAL, 2],
        [HORIZONTAL, 3],
        [BOTTOM_RIGHT, 5],
        [BOTTOM_LEFT, 7],
        [TOP_RIGHT, 11],
        [TOP_LEFT, 13],
    ]);

    let answer = 0;

    for (let i = 0; i < grid.length; i++) {
        for (let j = 0; j < grid[0].length; j++) {
            const symbol = grid[i][j];
            const start = scoreMap.get(symbol);

            if (!start) {
                continue;
            }

            let multiplier = 1 + i + 1000 * j;
            answer += start * multiplier;
        }
    }

    return new Solution(answer);

    function determineCurrentSymbol(neighbors) {
        if (pointsDown(neighbors.north)) {
            if (pointsUp(neighbors.south)) {
                return VERTICAL;
            }

            if (pointsRight(neighbors.west)) {
                return TOP_LEFT;
            }

            if (pointsLeft(neighbors.east)) {
                return TOP_RIGHT;
            }
        }

        if (pointsUp(neighbors.south)) {
            if (pointsRight(neighbors.west)) {
                return BOTTOM_LEFT;
            }

            if (pointsLeft(neighbors.east)) {
                return BOTTOM_RIGHT;
            }
        }

        if (pointsLeft(neighbors.east) && pointsRight(neighbors.west)) {
            return HORIZONTAL;
        }

        if (blockedFromEast(neighbors.east) && blockedFromWest(neighbors.west)) {
            return VERTICAL;
        }

        if (blockedFromNorth(neighbors.north) && blockedFromSouth(neighbors.south)) {
            return HORIZONTAL;
        }

        if (blockedFromNorth(neighbors.north) && blockedFromEast(neighbors.east)) {
            return BOTTOM_LEFT;
        }

        if (blockedFromNorth(neighbors.north) && blockedFromWest(neighbors.west)) {
            return BOTTOM_RIGHT;
        }

        if (blockedFromSouth(neighbors.south) && blockedFromEast(neighbors.east)) {
            return TOP_LEFT;
        }

        if (blockedFromSouth(neighbors.south) && blockedFromWest(neighbors.west)) {
            return TOP_RIGHT;
        }

        return DAMAGED;
    }

    function blockedFromWest(symbol) {
        return (
            symbol === OUT_OF_BOUNDS ||
            symbol === WALL ||
            symbol === VERTICAL ||
            symbol === BOTTOM_LEFT ||
            symbol === TOP_LEFT
        );
    }

    function blockedFromEast(symbol) {
        return (
            symbol === OUT_OF_BOUNDS ||
            symbol === WALL ||
            symbol === VERTICAL ||
            symbol === BOTTOM_RIGHT ||
            symbol === TOP_RIGHT
        );
    }

    function blockedFromSouth(symbol) {
        return (
            symbol === OUT_OF_BOUNDS ||
            symbol === WALL ||
            symbol === HORIZONTAL ||
            symbol === BOTTOM_LEFT ||
            symbol === BOTTOM_RIGHT
        );
    }

    function blockedFromNorth(symbol) {
        return (
            symbol === OUT_OF_BOUNDS ||
            symbol === WALL ||
            symbol === HORIZONTAL ||
            symbol === TOP_LEFT ||
            symbol === TOP_RIGHT
        );
    }

    function pointsDown(symbol) {
        return symbol === BOTTOM_LEFT || symbol === BOTTOM_RIGHT || symbol === VERTICAL;
    }

    function pointsUp(symbol) {
        return symbol === TOP_LEFT || symbol === TOP_RIGHT || symbol === VERTICAL;
    }

    function pointsRight(symbol) {
        return symbol === BOTTOM_RIGHT || symbol === TOP_RIGHT || symbol === HORIZONTAL;
    }

    function pointsLeft(symbol) {
        return symbol === BOTTOM_LEFT || symbol === TOP_LEFT || symbol === HORIZONTAL;
    }

    function getValueWithDelta(x, y, delta) {
        return getValue(x + delta.dx, y + delta.dy);
    }

    function getValue(x, y) {
        if (x < 0 || x >= grid.length || y < 0 || y >= grid[0].length) {
            return OUT_OF_BOUNDS;
        }
        return grid[x][y];
    }

    function print() {
        console.log();
        for (let i = 0; i < grid.length; i++) {
            let line = '';
            for (let j = 0; j < grid[0].length; j++) {
                line += grid[i][j];
            }
            console.log(line);
        }
        console.log();
    }
}
