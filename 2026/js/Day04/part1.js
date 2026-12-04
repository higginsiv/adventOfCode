import { Solution } from '#tools/solution.js';

export default function solve({ lines, rawData }) {
    const WILD = '?';
    const CHOICES = ['r', 'o', 'y', 'g', 'b', 'v'];

    const answer = lines.reduce((total, curr) => {
        const chars = curr.split('');

        let size = 0;
        let solved = false;
        let patterns = [[]];

        while (!solved) {
            size++;

            const nextChar = chars[size - 1];
            if (nextChar !== WILD) {
                addCharToPatterns(patterns, nextChar);
            } else {
                let newPatterns = [];
                CHOICES.forEach((choice) => {
                    const newChoicePatterns = [];
                    patterns.forEach((pattern) => {
                        const newPattern = [...pattern];
                        newPattern.push(choice);
                        newChoicePatterns.push(newPattern);
                    });
                    newPatterns = [...newPatterns, ...newChoicePatterns];
                });
                patterns = [...newPatterns];
            }

            for (let i = 0; i < patterns.length; i++) {
                const pattern = patterns[i];
                const doesMatch = doesPatternMatch(chars, pattern);

                if (doesMatch) {
                    solved = true;
                    break;
                }
            }
        }
        return total + size;
    }, 0);
    return new Solution(answer);

    function doesPatternMatch(chars, pattern) {
        const size = pattern.length;
        for (let i = 0; i < chars.length; i++) {
            if (chars[i] !== pattern[i % size] && chars[i] !== WILD) {
                return false;
            }
        }
        return true;
    }

    function addCharToPatterns(patterns, char) {
        patterns.forEach((pattern) => {
            pattern.push(char);
        });
    }
}
