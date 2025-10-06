type Listener = (val: string) => any;

class FilterEmit {
    private static value = '';
    private static listeners: Listener[] = [];

    public static get() {
        return this.value;
    }

    public static set(val: string) {
        this.value = val;
        this.trigger();
    }

    public static on(cb: Listener) {
        this.listeners.push(cb);
    }

    public static off(cb: Listener) {
        const index = this.listeners.findIndex((fn) => fn === cb);

        if (index >= 0) {
            this.listeners.splice(index, 1);
        }
    }

    private static trigger() {
        this.listeners.forEach((fn) => {
            fn(this.value);
        });
    }
}

export default FilterEmit;
