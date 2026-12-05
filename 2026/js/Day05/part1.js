import { Solution } from '#tools/solution.js';

export default function solve({ lines, rawData }) {
    class Button {
        constructor(type, params) {
            this.type = type;
            this.params = params;
        }
    }

    const buttons = [];
    rawData
        .replaceAll('[', '')
        .replaceAll(']', '')
        .split(' ')
        .forEach((buttonString) => {
            let button;
            if (buttonString.includes('oct')) {
                button = new Button('oct');
            } else if (buttonString.includes('->')) {
                const elements = buttonString.split('->');
                button = new Button('replace', elements);
            } else if (buttonString.includes('*')) {
                const multiplier = parseInt(buttonString.replace('*', ''));
                button = new Button('mult', [multiplier]);
            } else if (buttonString.includes('/')) {
                const divisor = parseInt(buttonString.replace('/', ''));
                button = new Button('div', [divisor]);
            } else if (buttonString.includes('bksp')) {
                button = new Button('bksp');
            } else {
                button = new Button('append', [parseInt(buttonString)]);
            }
            buttons.push(button);
        });

    const cache = new Map();

    const answer = [...pressAll(0, 3)].reduce((total, current) => {
        return total + current;
    }, 0);
    return new Solution(answer);

    function pressAll(current, presses) {
        const key = generateKey(current, presses);

        if (cache.get(key)) {
            return cache.get(key);
        }

        if (presses === 0) {
            return new Set([current]);
        }

        let possibleResults = new Set();
        buttons.forEach((button) => {
            let newValue;
            switch (button.type) {
                case 'oct':
                    newValue = octify(current);
                    break;
                case 'replace':
                    newValue = replace(current, button.params[0], button.params[1]);
                    break;
                case 'mult':
                    newValue = multiply(current, button.params[0]);
                    break;
                case 'div':
                    newValue = divide(current, button.params[0]);
                    break;
                case 'append':
                    newValue = append(current, button.params[0]);
                    break;
                case 'bksp':
                    newValue = backspace(current);
            }

            const newResults = pressAll(newValue, presses - 1);
            possibleResults = possibleResults.union(newResults);
        });

        cache.set(key, possibleResults);
        return possibleResults;
    }

    function append(current, value) {
        if (current === 0) {
            return value;
        }

        return parseInt(`${current}${value}`);
    }

    function multiply(current, value) {
        return current * value;
    }

    function divide(current, value) {
        return Math.floor(current / value);
    }

    function replace(current, toReplace, value) {
        return parseInt(`${current}`.replaceAll(toReplace, value));
    }

    function octify(current) {
        return parseInt(current.toString(8));
    }

    function backspace(current) {
        let currentString = `${current}`;
        if (currentString.length === 1) {
            return 0;
        }
        return parseInt(currentString.slice(0, -1));
    }

    function generateKey(value, presses) {
        return `${value}-${presses}`;
    }
}
