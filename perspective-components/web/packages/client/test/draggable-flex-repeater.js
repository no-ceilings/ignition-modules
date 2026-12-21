// Run in an isolated DOM with the Perspective client, React, ReactDOM and the
// built client bundle loaded. Use real View and PropertyTree implementations.
// Only the page service and the embedded project's view store are simulated.
(function testRepeater() {
    const { ComponentRegistry, PropertyTree } = PerspectiveClient;
    const meta = ComponentRegistry.getMeta("noceilings.display.draggableFlexRepeater");
    const container = document.createElement("div");
    const starts = [], stops = [];
    const dispose = () => {};
    const page = {
        observeView: () => dispose,
        stopView: view => stops.push(view),
        startView(path, mountPath, inputs, parent) {
            const viewStore = {
                path, mountPath, inputs, parent, isValid: true,
                props: new PropertyTree({ defaultSize: { width: 150, height: 75 } }),
                startup() {},
                subscribe: () => dispose,
                setOutputListener(listener) { this.output = listener; },
                writeInputs(next) { this.inputs = next; },
                root: { getComponent: () => Card }
            };
            starts.push(viewStore);
            return { finishedLoading: true, viewStore };
        }
    };
    page.parent = { page };
    function Card({ layout }) {
        return React.createElement("input", { className: layout.classes().join(" "), style: layout.style() });
    }
    const a = { asset: "a", instanceId: "view input", value: 1, instancePosition: { grow: 3, align: "center" },
        instanceStyle: { color: "red" } };
    const b = { asset: "b", value: 2, index: 21 };
    const tree = new PropertyTree({
        path: "Cards/Pump", drag: { keyProperty: "asset", enabled: false }, instances: [a, b],
        elementPosition: { grow: 1, shrink: 1, basis: 0, align: "flex-end" },
        elementStyle: { color: "blue" }, useDefaultViewWidth: false
    });
    const store = { props: tree, view: { page }, viewMountPath: "primary", addressPathString: "0:1" };
    function render() {
        const props = meta.getPropsReducer(tree);
        ReactDOM.render(React.createElement(meta.getViewComponent(), {
            store, props, emit: ({style}) => ({style})
        }), container);
    }
    function check(condition, message) {
        if (!condition) throw new Error(message);
    }
    try {
        check(ComponentRegistry.getMeta("noceilings.input.copyToClipboard"), "clipboard registration");
        check(ComponentRegistry.getMeta("noceilings.container.interactionDetails"), "interaction registration");
        render();
        const [first, second] = starts;
        check(starts.length === 2 && first.parent === store && first.mountPath !== second.mountPath, "mounts");
        check(first.inputs.asset.$v === "a" && first.inputs.instanceId.$v === "view input", "parameter forwarding");
        check(first.inputs.index === 0 && second.inputs.index.$v === 21, "implicit and explicit index");
        check(!("instanceStyle" in first.inputs || "instancePosition" in first.inputs), "metadata isolation");
        const input = container.querySelector("input");
        check(input && input.style.color === "red" && input.style.flexGrow === "3", "view styling");
        const position = meta.getPropsReducer(tree).elementPosition;
        check(Object.keys(position).sort().join() === "basis,grow,shrink", "legacy elementPosition.align leaked into reducer");
        check(input.style.alignSelf === "center", "instancePosition.align no longer applied");
        check(container.querySelectorAll("input")[1].style.alignSelf === "", "legacy elementPosition.align still applied");
        input.value = "unsaved";
        const outputs = new PropertyTree({ value: 9, details: { state: "running" } });
        first.output("value", outputs.readEncoded("value", false));
        first.output("details", outputs.readEncoded("details", false));
        check(tree.read("instances[0].details.state") === "running", "nested encoded output");
        check(tree.read("instances[0].value") === 9, "first output");
        tree.write("instances", tree.readArray("instances").reverse());
        outputs.write("value", 10);
        first.output("value", outputs.readEncoded("value", false)); // Before the next reducer/render cycle.
        check(tree.read("instances[1].value") === 10 && tree.read("instances[0].value") === 2, "pending move");
        render();
        check(starts.length === 2 && !stops.length, "unexpected restart");
        check(container.querySelectorAll("input")[1] === input && input.value === "unsaved", "lost input state");
        check(first.inputs.index === 1 && first.inputs.value.$v === 10, "updated inputs");
        second.output("status", "ready");
        check(tree.read("instances[0].status") === "ready", "new output after move");
        tree.write("direction", "column");
        for (let i = 0; i < 12; i++) {
            const reordered = tree.readArray("instances").reverse();
            tree.write("instances", reordered);
            render();
            const position = reordered.findIndex(row => row.asset === "a");
            first.output("value", i);
            check(tree.read(`instances[${position}].value`) === i, "output on repeated move");
            check(container.querySelectorAll("input")[position] === input && input.value === "unsaved",
                "input on repeated move");
        }
        check(starts.length === 2 && !stops.length, "column moves restarted views");
        tree.write("instances", [b]);
        first.output("value", 88);
        render();
        check(stops.length === 1 && stops[0] === first && tree.read("instances[0].value") === 2, "removal");
        tree.write("instances", [b, a]);
        render();
        first.output("value", 99);
        check(tree.read("instances[1].value") === 1 && starts[2].mountPath !== first.mountPath, "stale listener");
        tree.write("path", "Cards/New");
        render();
        check(stops.length === 3 && starts.length === 5, "path change");
        tree.write("instances", [{ value: 1 }, { value: 2 }, { asset: 0, value: 3 }, { asset: 0, value: 4 }]);
        render();
        const fallback = starts.slice(-4);
        check(new Set(fallback.map(view => view.mountPath)).size === 4, "fallback collision");
        tree.write("instances", tree.readArray("instances").reverse());
        render();
        fallback[0].output("value", 11);
        fallback[2].output("value", 33);
        check(tree.read("instances[3].value") === 11 && tree.read("instances[1].value") === 33, "fallback order");
        tree.write("path", "");
        render();
        check(starts.length === stops.length, "cleanup");
        const minimal = new PropertyTree({ path: "Cards/Pump", instances: [null, { instanceId: 0 }] });
        const reduced = meta.getPropsReducer(minimal);
        check(reduced.keyProperty === "instanceId" && reduced.params[0] === null &&
            reduced.params[1].instanceId.$v === 0, "defaults and missing rows");
    } finally {
        ReactDOM.unmountComponentAtNode(container);
    }
})();
