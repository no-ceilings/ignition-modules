// Run in a browser with PerspectiveClient, PerspectiveComponents, PerspectiveDesigner,
// React, ReactDOM and the module client bundle loaded. Uses actual Designer
// stores with a simulated project page service.
(function testDesignerRootReference() {
    const { ComponentRegistry, layoutCallbackCreator, PropertyTree } = PerspectiveClient;
    const { DesignerComponentStore } = PerspectiveDesigner;
    const created = [];
    const page = {
        parent: {
            isDesigner: true, isPreviewing: false,
            instrumentation: { begin: () => ({ done() {} }) },
            selection: { isSelected: () => true, isDeepSelected: () => false }
        },
        observeView: () => () => {},
        startView(path, mountPath, params, owner) {
            const viewStore = {
                path, mountPath, params, owner, isValid: true,
                props: new PropertyTree({ defaultSize: { width: 100, height: 60 } }),
                startup() {}, subscribe: () => () => {}, setOutputListener() {}, writeInputs() {},
                root: { getComponent: () => ({layout}) => React.createElement("div", {
                    className: layout.classes().join(" "), style: layout.style(),
                    "data-component-path": mountPath + ".0"
                }, "Embedded view") }
            };
            created.push(viewStore);
            return { finishedLoading: true, viewStore };
        },
        stopView() {}
    };
    page.parent.page = page;
    const view = {
        page, mountPath: "D", defaultsStore: { findDefaults: () => ({}), findChildPositionDefaults: () => ({}) }
    };
    const workspace = document.createElement("div");
    workspace.className = "designer-workspace";
    workspace.style.position = "relative";
    document.body.append(workspace);
    const scenarios = [
        ["clipboard", "noceilings.input.copyToClipboard", { icon: { path: "" } }],
        ["native-empty", "ia.display.flex-repeater", { path: "", instances: [] }],
        ["custom-empty", "noceilings.display.draggableFlexRepeater", { path: "", instances: [] }],
        ["native-populated", "ia.display.flex-repeater", { path: "Card", instances: [{ id: "a" }, { id: "b" }] }],
        ["custom-populated", "noceilings.display.draggableFlexRepeater", { path: "Card", instances: [{ id: "a" }, { id: "b" }], drag: { handle: { icon: { path: "" } } } }],
        ["custom-disabled", "noceilings.display.draggableFlexRepeater", { path: "Card", instances: [{ id: "a" }], drag: { enabled: false } }]
    ];
    const result = [];
    for (let i = 0; i < scenarios.length; i++) {
        const [name, type, props] = scenarios[i];
        const meta = ComponentRegistry.getMeta(type);
        const store = new DesignerComponentStore(view, null, { type, version: 0, props, position: {}, meta: {} }, [0, i + 1]);
        const host = document.createElement("div");
        workspace.append(host);
        const layout = layoutCallbackCreator.forClassAndStyle(() => ({ width: 320, height: 100 }), ["designing", "selected"]);
        const emit = store.emitterFactory(layout);
        const emitted = emit();
        const render = () => ReactDOM.render(React.createElement(meta.getViewComponent(), {
            props: meta.getPropsReducer(store.props), store, emit, layout
        }), host);
        render();
        const root = host.firstElementChild;
        const rect = root.getBoundingClientRect();
        let bounds;
        try { bounds = store.screenDetailedRect; } catch (e) { bounds = {error: e.message}; }
        result.push({ name, emittedRef: typeof emitted.ref, rootPath: root.dataset.componentPath,
            rootSize: [rect.width,rect.height], storeRefMatches: store.element === root,
            designerSize: [bounds.width,bounds.height], error: bounds.error, focusRootOnly: !!meta.focusRootOnly,
            isContainer: !!meta.isContainer });
        if (store.element !== root || bounds.width !== rect.width || bounds.height !== rect.height ||
            rect.width <= 0 || rect.height <= 0) {
            throw new Error(name + ": Designer root registration or dimensions incorrect");
        }
        render();
        if (store.element !== root || host.firstElementChild !== root) {
            throw new Error(name + ": root changed on rerender");
        }
        ReactDOM.unmountComponentAtNode(host);
        if (store.element != null) throw new Error(name + ": Designer root ref did not clear");
    }
    workspace.remove();
    return result;
})()
