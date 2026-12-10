export default class PriorityQueue {
    items;
    comparator;

    constructor(initial, comparator) {
        this.comparator = comparator;
        this.items = Array.isArray(initial) ? [...initial] : [initial];

        // Heapify in O(n) in case `initial` contains multiple items. This is for backwards compatibility from before the perf improvements
        for (let i = (this.items.length >> 1) - 1; i >= 0; i--) {
            this.#bubbleDown(i);
        }
    }

    isNotEmpty() {
        return this.items.length > 0;
    }

    next() {
        if (this.items.length === 0) return undefined;
        if (this.items.length === 1) return this.items.pop();

        const top = this.items[0];
        this.items[0] = this.items.pop();
        this.#bubbleDown(0);
        return top;
    }

    insert(item) {
        this.items.push(item);
        this.#bubbleUp(this.items.length - 1);
    }

    #bubbleUp(index) {
        while (index > 0) {
            const parent = (index - 1) >> 1;
            if (this.comparator(this.items[index], this.items[parent]) < 0) {
                [this.items[index], this.items[parent]] = [this.items[parent], this.items[index]];
                index = parent;
            } else {
                break;
            }
        }
    }

    #bubbleDown(index) {
        const length = this.items.length;

        while (true) {
            const left = (index << 1) + 1;
            const right = left + 1;
            let best = index;

            if (left < length && this.comparator(this.items[left], this.items[best]) < 0) {
                best = left;
            }
            if (right < length && this.comparator(this.items[right], this.items[best]) < 0) {
                best = right;
            }

            if (best !== index) {
                [this.items[index], this.items[best]] = [this.items[best], this.items[index]];
                index = best;
            } else {
                break;
            }
        }
    }
}
