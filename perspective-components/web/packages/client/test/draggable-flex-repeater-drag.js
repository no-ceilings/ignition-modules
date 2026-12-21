// Requires a real DOM with layout and Web Animations, the shipped Perspective
// runtime, React, ReactDOM and the built component's CSS and JS.
(function testDrag() {
    const { ComponentRegistry, PropertyTree } = PerspectiveClient;
    const meta = ComponentRegistry.getMeta("noceilings.display.draggableFlexRepeater");
    const container = document.createElement("div");
    document.body.appendChild(container);
    const events = [], starts = [], stops = [], refCalls = [];
    const emittedRef = node => refCalls.push(node);
    const page = {
        observeView: () => () => {},
        stopView: view => stops.push(view),
        startView(path, mountPath, inputs) {
            const viewStore = {
                path, mountPath, inputs, isValid: true,
                props: new PropertyTree({ defaultSize: { width: 100, height: 70 } }),
                startup() {},
                subscribe: () => () => {},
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
        return React.createElement("div", { className: layout.classes().join(" "), style: layout.style() },
            React.createElement("input", { style: { width: 80 } }));
    }
    const initial = [
        { id: "a", value: 1, instancePosition: { align: "center" } }, { id: "b", value: 2 }, { id: "c", value: 3 }
    ];
    const tree = new PropertyTree({
        path: "Card", instances: initial, direction: "row", wrap: "nowrap",
        elementPosition: { align: "flex-end" },
        drag: { keyProperty: "id", handle: { icon: { path: "" }, style: { backgroundColor: "orange" } } }
    });
    const store = { props: tree, view: { page }, viewMountPath: "primary", addressPathString: "0:2" };
    function render() {
        ReactDOM.render(React.createElement(meta.getViewComponent(), {
            store, props: meta.getPropsReducer(tree),
            emit: ({ style, classes }) => ({
                className: classes.join(" "), style: { ...style, width: 600, height: 360 }, ref: emittedRef
            }),
            componentEvents: { fireComponentEvent: (name, event) => events.push({ name, event }) }
        }), container);
    }
    function check(condition, message) {
        if (!condition) throw new Error(message);
    }
    const root = () => container.firstElementChild;
    const handles = () => root().querySelectorAll("button");
    const rows = () => tree.readArray("instances");
    const keys = () => rows().map(row => row.id).join("");
    let pointerId = 10;
    function pointer(target, type, x, y, interaction = "mouse") {
        target.dispatchEvent(new PointerEvent(type, {
            bubbles: true, cancelable: true, pointerId, pointerType: interaction,
            isPrimary: true, button: 0, buttons: type === "pointerup" ? 0 : 1, clientX: x, clientY: y
        }));
    }
    function gesture(from, to, interaction = "mouse") {
        pointerId++;
        const handle = handles()[from];
        const initialRect = handle.getBoundingClientRect();
        const targetRect = root().children[to].getBoundingClientRect();
        const activeRect = root().children[from].getBoundingClientRect();
        const horizontal = tree.readString("direction").startsWith("row");
        const x = initialRect.left + initialRect.width / 2;
        const y = initialRect.top + initialRect.height / 2;
        const targetX = x + (horizontal ? targetRect.left + targetRect.width / 2 -
            (activeRect.left + activeRect.width / 2) + (targetRect.left > activeRect.left ? 5 : -5) : 0);
        const targetY = y + (!horizontal ? targetRect.top + targetRect.height / 2 -
            (activeRect.top + activeRect.height / 2) + (targetRect.top > activeRect.top ? 5 : -5) : 0);
        pointer(handle, "pointerdown", x, y, interaction);
        pointer(window, "pointermove", targetX, targetY, interaction);
        return {
            drop: () => pointer(window, "pointerup", targetX, targetY, interaction),
            cancel: () => pointer(window, "pointercancel", targetX, targetY, interaction)
        };
    }
    try {
        render();
        check(handles().length === 3 && handles()[0].style.backgroundColor === "orange", "native handle styles");
        check(starts.length === 3, "initial mounts");
        check(root().children[0].style.alignSelf === "center" && root().children[1].style.alignSelf === "",
            "drag layout incorrectly applies position alignment");
        check(refCalls.length === 1 && refCalls[0] === root(), "emitted root ref missing");
        const input = root().querySelector("input");
        input.value = "unsaved";
        const button = handles()[0];
        const buttonRect = button.getBoundingClientRect();
        pointer(button, "pointerdown", buttonRect.left + 2, buttonRect.top + 2);
        pointer(window, "pointermove", buttonRect.left + 3, buttonRect.top + 2);
        pointer(window, "pointerup", buttonRect.left + 3, buttonRect.top + 2);
        check(events.length === 0 && keys() === "abc", "movement threshold");
        const drag = gesture(0, 2);
        check(keys() === "abc" && events.length === 0, "preview changed source data");
        check(root().children[0].style.order === "2", "preview order");
        check(root().children[1].getAnimations().length > 0, "peer animation");
        starts[0].output("value", 98);
        render();
        check(root().children[0].style.order === "2" && starts.length === 3, "output render disrupted local preview");
        check(refCalls.length === 1 && refCalls[0] === root(), "root ref detached during rerender");
        const concurrent = new PropertyTree({ value: 99 });
        starts[0].output("value", concurrent.readEncoded("value", false));
        drag.drop();
        check(JSON.stringify(tree.readEncoded("instances[2].value", false)) ===
            JSON.stringify(concurrent.readEncoded("value", false)), "encoded output lost on drop");
        check(keys() === "bca" && tree.read("instances[2].value") === 99, "latest output lost on commit");
        check(events.length === 1 && events[0].name === "onReorder", "event count or name");
        const emitted = events[0].event;
        check(Object.keys(emitted).sort().join() === "fromIndex,instances,interaction,toIndex" &&
            emitted.fromIndex === 0 && emitted.toIndex === 2 && emitted.interaction === "mouse" &&
            emitted.instances[2].value === 99, "event payload");
        // Output before rendering the committed array must reach the moved row.
        starts[0].output("status", "moved");
        check(tree.read("instances[2].status") === "moved", "output immediately after drop");
        render();
        check(root().querySelectorAll("input")[2] === input && input.value === "unsaved", "input remounted");
        check(starts.length === 3 && stops.length === 0, "view restarted");

        tree.write("direction", "column");
        render();
        gesture(2, 0, "touch").drop();
        render();
        check(keys() === "abc" && events.length === 2 && events[1].event.interaction === "touch", "vertical touch");
        check(root().querySelector("input") === input && starts.length === 3, "touch move remounted view");
        tree.write("direction", "row-reverse");
        render();
        gesture(0, 2).drop();
        render();
        check(keys() === "bca", "reverse horizontal sorting");
        tree.write("direction", "column-reverse");
        render();
        gesture(2, 0, "touch").drop();
        render();
        check(keys() === "abc", "reverse vertical sorting");

        tree.write("drag.updateInstances", false);
        render();
        const controlled = gesture(0, 2);
        controlled.drop();
        check(keys() === "abc" && events.length === 5 && events[4].event.instances.map(row => row.id).join("") === "bca",
            "externally controlled order");
        check(!root().children[0].style.order && !root().children[0].style.transform, "preview not cleared");
        tree.write("instances", events[4].event.instances);
        render();
        check(root().querySelectorAll("input")[2] === input && starts.length === 3, "accepted order remounted");

        gesture(2, 0).cancel();
        check(keys() === "bca" && events.length === 5, "cancel emitted or committed");
        const interrupted = gesture(2, 0);
        tree.write("instances", rows().reverse());
        interrupted.drop();
        render();
        check(keys() === "acb" && events.length === 5, "external reorder overwritten");
        tree.write("drag.updateInstances", true);
        tree.write("wrap", "wrap");
        render();
        check(handles().length === 0 && starts.length === 3, "wrapped rendering or identity");
        tree.write("wrap", "nowrap");
        tree.write("drag.enabled", false);
        render();
        check(handles().length === 0 && starts.length === 3, "disabled dragging");
        tree.write("drag.enabled", true);
        tree.write("drag.handle.enabled", false);
        render();
        const field = root().querySelector("input");
        const rect = field.getBoundingClientRect();
        pointer(field, "pointerdown", rect.left + 2, rect.top + 2);
        pointer(window, "pointermove", rect.left + 200, rect.top + 200);
        pointer(window, "pointerup", rect.left + 200, rect.top + 200);
        check(events.length === 5, "interactive control triggered whole-item drag");

        tree.write("drag.handle.enabled", true);
        page.parent.isDesigner = true;
        render();
        check(handles()[0].disabled && starts.length === 3, "Designer editing");
        page.parent.isPreviewing = true;
        render();
        check(!handles()[0].disabled, "Designer preview");
        page.parent.isDesigner = false;
        tree.write("direction", "row");
        tree.write("instances", [{ value: 1 }, { value: 1 }]);
        render();
        const equalInputs = Array.from(root().querySelectorAll("input"));
        equalInputs[0].value = "distinct";
        gesture(0, 1).drop();
        render();
        check(root().querySelectorAll("input")[1] === equalInputs[0], "identical row lost explicit drag identity");
        check(events.length === 6, "identical row move event");
        check(refCalls.length === 1, "root ref changed across reorders");
        const pending = gesture(1, 0);
        const oldItem = root().children[1];
        ReactDOM.unmountComponentAtNode(container);
        check(refCalls.length === 2 && refCalls[1] === null, "emitted root ref did not clear on unmount");
        check(!oldItem.style.transform && !oldItem.style.order,
            "unmount left drag preview active");
        pending.drop();
        check(events.length === 6, "unmounted drag committed a reorder");
        window.repeaterDragTestResult = "PASS";
    } catch (error) {
        window.repeaterDragTestResult = error.message;
        throw error;
    } finally {
        ReactDOM.unmountComponentAtNode(container);
        container.remove();
    }
})();
