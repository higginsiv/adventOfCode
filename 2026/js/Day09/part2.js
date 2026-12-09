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

    const SAFE_DIR = new Map([
        [
            VERTICAL,
            [
                [1, 0],
                [-1, 0],
            ],
        ],
        [
            HORIZONTAL,
            [
                [0, 1],
                [0, -1],
            ],
        ],
        [
            BOTTOM_LEFT,
            [
                [1, 0],
                [0, -1],
            ],
        ],
        [
            BOTTOM_RIGHT,
            [
                [1, 0],
                [0, 1],
            ],
        ],
        [
            TOP_LEFT,
            [
                [-1, 0],
                [0, -1],
            ],
        ],
        [
            TOP_RIGHT,
            [
                [-1, 0],
                [0, 1],
            ],
        ],
    ]);

    const N = 1,
        E = 2,
        S = 4,
        W = 8;

    const SYMBOL_MASKS = [
        [VERTICAL, N | S],
        [HORIZONTAL, E | W],
        [BOTTOM_RIGHT, S | E],
        [BOTTOM_LEFT, S | W],
        [TOP_RIGHT, N | E],
        [TOP_LEFT, N | W],
    ];

    const grid = lines.map((line) => {
        return line.split('');
    });

    let numberWalls = 0;
    for (let i = 0; i < grid.length; i++) {
        for (let j = 0; j < grid[0].length; j++) {
            if (grid[i][j] === WALL) {
                numberWalls++;
            }
        }
    }
    const walkable = grid.length * grid[0].length - numberWalls;

    // Fill Grid with MUST have first
    fillGrid(grid);

    const damagedCells = [];
    for (let i = 0; i < grid.length; i++) {
        for (let j = 0; j < grid[0].length; j++) {
            if (grid[i][j] === DAMAGED) {
                damagedCells.push([i, j]);
            }
        }
    }

    // Solve the grid one cell at a time, prioritizing the ones with the fewest remaining options
    solveMRV();

    const answer = calculateTime(grid);
    return new Solution(answer);

    function solveMRV() {
        let bestCell = null;
        let bestOptions = null;
        let bestCount = Infinity;

        for (const [x, y] of damagedCells) {
            if (grid[x][y] !== DAMAGED) {
                continue;
            }

            const possible = getPossibleSymbols(getNeighbors(x, y));
            if (possible.length === 0) {
                return false;
            }

            if (possible.length < bestCount) {
                bestCount = possible.length;
                bestCell = [x, y];
                bestOptions = possible;
                if (bestCount === 2) {
                    break;
                }
            }
        }

        // No DAMAGED cells left — grid is completely filled
        if (bestCell === null) {
            return true;
        }

        const [bx, by] = bestCell;

        for (const symbol of bestOptions) {
            grid[bx][by] = symbol;

            const forced = propagate(bx, by);
            if (forced !== null) {
                const placed = [[bx, by], ...forced];

                if (!hasPrematureSubLoop(placed) && solveMRV()) {
                    return true;
                }

                // Undo everything propagate() filled
                for (const [ux, uy] of forced) {
                    grid[ux][uy] = DAMAGED;
                }
            }

            grid[bx][by] = DAMAGED;
        }

        return false;
    }

    function hasPrematureSubLoop(placedCells) {
        const cols = grid[0].length;
        const checked = new Set();

        for (const [sx, sy] of placedCells) {
            const startKey = sx * cols + sy;
            if (checked.has(startKey)) continue;

            const startSymbol = grid[sx][sy];
            const [dx, dy] = SAFE_DIR.get(startSymbol)[0];

            let prevX = sx;
            let prevY = sy;
            let currX = sx + dx;
            let currY = sy + dy;
            let steps = 1;

            checked.add(startKey);

            while (true) {
                if (currX === sx && currY === sy) {
                    // Closed a loop — invalid if it didn't cover every walkable cell
                    if (steps < walkable) return true;
                    break;
                }

                const sym = getValue(currX, currY, grid);
                if (sym === DAMAGED || sym === WALL || sym === OUT_OF_BOUNDS) {
                    break; // Open chain, not a closed loop yet
                }

                checked.add(currX * cols + currY);

                const [d1, d2] = SAFE_DIR.get(sym);
                let nextX = currX + d1[0];
                let nextY = currY + d1[1];

                if (nextX === prevX && nextY === prevY) {
                    nextX = currX + d2[0];
                    nextY = currY + d2[1];
                }

                prevX = currX;
                prevY = currY;
                currX = nextX;
                currY = nextY;
                steps++;
            }
        }

        return false;
    }

    function getNeighbors(x, y) {
        return {
            north: getValueWithDelta(x, y, NORTH, grid),
            east: getValueWithDelta(x, y, EAST, grid),
            south: getValueWithDelta(x, y, SOUTH, grid),
            west: getValueWithDelta(x, y, WEST, grid),
        };
    }

    function fillGrid(grid) {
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
                let startSymbol = getValue(current.x, current.y, grid);
                if (startSymbol !== DAMAGED) {
                    continue;
                }

                let neighbors = {};
                neighbors.north = getValueWithDelta(current.x, current.y, NORTH, grid);
                neighbors.east = getValueWithDelta(current.x, current.y, EAST, grid);
                neighbors.south = getValueWithDelta(current.x, current.y, SOUTH, grid);
                neighbors.west = getValueWithDelta(current.x, current.y, WEST, grid);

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
        return grid;
    }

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

    function getValueWithDelta(x, y, delta, grid) {
        return getValue(x + delta.dx, y + delta.dy, grid);
    }

    function getValue(x, y, grid) {
        if (x < 0 || x >= grid.length || y < 0 || y >= grid[0].length) {
            return OUT_OF_BOUNDS;
        }
        return grid[x][y];
    }

    function gridIsFilled(grid) {
        for (let i = 0; i < grid.length; i++) {
            for (let j = 0; j < grid[0].length; j++) {
                if (grid[i][j] === DAMAGED) {
                    return false;
                }
            }
        }
        return true;
    }

    function calculateTime(grid) {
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
        return answer;
    }

    function getPossibleSymbols(neighbors) {
        let strong = 0;
        let weak = 0;

        if (pointsDown(neighbors.north)) strong |= N;
        else if (neighbors.north === DAMAGED) weak |= N;

        if (pointsLeft(neighbors.east)) strong |= E;
        else if (neighbors.east === DAMAGED) weak |= E;

        if (pointsUp(neighbors.south)) strong |= S;
        else if (neighbors.south === DAMAGED) weak |= S;

        if (pointsRight(neighbors.west)) strong |= W;
        else if (neighbors.west === DAMAGED) weak |= W;

        const open = strong | weak;

        const possible = [];
        for (const [symbol, mask] of SYMBOL_MASKS) {
            // 1. Must include EVERY strongly open direction
            // 2. Every direction of the symbol must be open (strong or weak)
            if ((mask & strong) === strong && (mask & open) === mask) {
                possible.push(symbol);
            }
        }
        return possible;
    }

    function connectsTo(x, y, symbol, targetX, targetY) {
        return SAFE_DIR.get(symbol).some(([dx, dy]) => x + dx === targetX && y + dy === targetY);
    }

    function propagate(startX, startY) {
        const changed = [];
        const queue = [];

        for (const { dx, dy } of NEIGHBOR_DELTAS) {
            const nx = startX + dx;
            const ny = startY + dy;
            if (getValue(nx, ny, grid) === DAMAGED) {
                queue.push([nx, ny]);
            }
        }

        while (queue.length > 0) {
            const [cx, cy] = queue.pop();
            if (grid[cx][cy] !== DAMAGED) continue;

            const possible = getPossibleSymbols(getNeighbors(cx, cy));

            if (possible.length === 0) {
                // Contradiction: undo everything this guess forced
                for (const [ux, uy] of changed) {
                    grid[ux][uy] = DAMAGED;
                }
                return null;
            }

            if (possible.length === 1) {
                grid[cx][cy] = possible[0];
                changed.push([cx, cy]);

                for (const { dx, dy } of NEIGHBOR_DELTAS) {
                    const nx = cx + dx;
                    const ny = cy + dy;
                    if (getValue(nx, ny, grid) === DAMAGED) {
                        queue.push([nx, ny]);
                    }
                }
            }
        }

        return changed;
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
