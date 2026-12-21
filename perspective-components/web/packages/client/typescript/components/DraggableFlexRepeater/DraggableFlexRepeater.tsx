import * as React from 'react';
import {
    Component, ComponentMeta, ComponentProps, IconRenderer, OutputListener, PageStore, PComponent,
    PlainObject, PropertyTree, SizeObject, Style, StyleObject, View, ViewProps
} from '@inductiveautomation/perspective-client';
import { IdentityState, reconcile } from './InstanceIdentity';
import { DragController } from './DragController';

export const COMPONENT_TYPE = "noceilings.display.draggableFlexRepeater";

interface Position {
    grow?: number;
    shrink?: number;
    basis?: string | number;
}

interface InstancePosition extends Position {
    align?: React.CSSProperties["alignSelf"];
}

interface DragOptions {
    enabled: boolean;
    updateInstances: boolean;
    threshold: number;
    animationDuration: number;
    handle: {
        enabled: boolean;
        position: "left" | "right" | "top" | "bottom";
        icon: { path?: string; library?: string; name?: string; color?: string; style?: StyleObject };
        style: Style;
    };
}

interface RepeaterProps {
    path: string;
    keyProperty: string;
    drag: DragOptions;
    rows: PlainObject[];
    params: Array<PlainObject | null>;
    layout: React.CSSProperties;
    useDefaultViewWidth: boolean;
    useDefaultViewHeight: boolean;
    elementPosition: Position;
    elementStyle: Style;
}

function keyProperty(tree: PropertyTree): string {
    const { keyProperty } = tree.readObject("drag", {});
    return typeof keyProperty === "string" ? keyProperty : "instanceId";
}

function dragOptions(tree: PropertyTree): DragOptions {
    const drag = tree.readObject("drag", {});
    const handle = drag.handle || {};
    const position = handle.position;
    const number = (value: any, fallback: number) =>
        typeof value === "number" && Number.isFinite(value) ? Math.max(0, value) : fallback;
    return {
        enabled: drag.enabled !== false,
        updateInstances: drag.updateInstances !== false,
        threshold: number(drag.threshold, 6),
        animationDuration: number(drag.animationDuration, 200),
        handle: {
            enabled: handle.enabled !== false,
            position: position === "right" || position === "top" || position === "bottom" ? position : "left",
            icon: handle.icon || { path: "material/drag_indicator" },
            style: PropertyTree.parseStyle(handle.style || {})
        }
    };
}

function validRow(row: any): row is PlainObject {
    return row !== null && typeof row === "object" && !Array.isArray(row);
}

function applyPosition(style: Style, position: Position) {
    if (position.grow !== undefined) style.applyCssProperties({ flexGrow: position.grow });
    if (position.shrink !== undefined) style.applyCssProperties({ flexShrink: position.shrink });
    if (position.basis !== undefined) style.applyCssProperties({ flexBasis: position.basis });
}

function applyInstancePosition(style: Style, position: InstancePosition) {
    applyPosition(style, position);
    if (position.align !== undefined) style.applyCssProperties({ alignSelf: position.align });
}

function rootStyle(props: RepeaterProps, row: PlainObject): StyleObject {
    const style = new Style();
    applyPosition(style, props.elementPosition);
    style.applyStyle(props.elementStyle);
    if (row.instanceStyle) {
        const override = PropertyTree.parseStyle(row.instanceStyle).toStyleProps();
        style.applyCssProperties(override.style);
        if (override.className) style.replaceClasses(override.className.split(" "));
    }
    if (row.instancePosition) applyInstancePosition(style, row.instancePosition);
    const horizontal = props.layout.flexDirection?.startsWith("row");
    if (horizontal ? props.useDefaultViewWidth : props.useDefaultViewHeight) {
        applyPosition(style, { grow: 0, shrink: 0, basis: "auto" });
    }
    const result = style.toStyleProps();
    return { classes: result.className, ...result.style };
}

// Perspective installs the listener when the view starts. Keep that callback
// stable across moves, and disconnect it before the old view shuts down.
class RepeaterInstance extends React.Component<ViewProps & { onOutput: OutputListener }> {
    private disposed = false;

    private output: OutputListener = (name, value) => {
        if (!this.disposed) this.props.onOutput(name, value);
    };

    componentWillUnmount() {
        this.disposed = true;
    }

    render() {
        const { onOutput, ...view } = this.props;
        return <View {...view} outputListener={this.output} />;
    }
}

type Props = ComponentProps<RepeaterProps>;

interface OrderHint {
    before: string;
    after: string;
    identity: IdentityState;
}
interface RepeaterState extends IdentityState {
    orderHint?: OrderHint;
}

function sameOrder(slots: number[], identity: IdentityState): boolean {
    return slots.length === identity.slots.length && slots.every((slot, index) => slot === identity.slots[index].id);
}

function move<T>(items: T[], from: number, to: number): T[] {
    const result = items.slice();
    result.splice(to, 0, result.splice(from, 1)[0]);
    return result;
}

// The outer flex item owns sizing and drag transforms. View styling remains
// on the native view. A handle consumes space alongside that view.
function itemLayout(style: StyleObject): React.CSSProperties {
    const { flex, flexGrow, flexShrink, flexBasis, alignSelf, margin, marginTop,
        marginBottom, marginLeft, marginRight } = style;
    return { flex, flexGrow, flexShrink, flexBasis, alignSelf, margin, marginTop,
        marginBottom, marginLeft, marginRight, display: style.display === "none" ? "none" : undefined };
}

function contentStyle(style: StyleObject): StyleObject {
    const { flex, flexGrow, flexShrink, flexBasis, alignSelf, margin, marginTop,
        marginBottom, marginLeft, marginRight, order, ...content } = style;
    return { ...content, flexGrow: 1, flexShrink: 1, flexBasis: "auto" };
}

export class DraggableFlexRepeater extends Component<Props, RepeaterState> {
    state: RepeaterState = { slots: [], nextId: 0 };
    private controller?: DragController;
    private emittedRootRef?: React.Ref<HTMLDivElement>;
    private combinedRootRef?: (element: HTMLDivElement | null) => void;
    private committing?: OrderHint;

    static getDerivedStateFromProps({ props }: Props, previous: RepeaterState): RepeaterState {
        const hint = previous.orderHint;
        if (hint) {
            const snapshot = JSON.stringify(props.rows);
            if (snapshot === hint.after || snapshot !== hint.before) {
                return { ...reconcile(hint.identity, props.rows, props.keyProperty), orderHint: undefined };
            }
        }
        return reconcile(previous, props.rows, props.keyProperty);
    }

    private setRoot = (element: HTMLDivElement | null) => {
        this.controller?.cancel();
        this.controller = element ? new DragController(element) : undefined;
    };

    // Keep Perspective's root registration and the drag controller attached
    // to the same element. Cache by ref identity so a normal rerender does
    // not detach the element or cancel an in-progress drag.
    private rootRef(emittedRef: React.Ref<HTMLDivElement> | undefined): (element: HTMLDivElement | null) => void {
        if (!this.combinedRootRef || this.emittedRootRef !== emittedRef) {
            this.emittedRootRef = emittedRef;
            this.combinedRootRef = element => {
                this.setRoot(element);
                if (typeof emittedRef === "function") {
                    emittedRef(element);
                } else if (emittedRef) {
                    (emittedRef as React.MutableRefObject<HTMLDivElement | null>).current = element;
                }
            };
        }
        return this.combinedRootRef;
    }

    private dragLayout(): boolean {
        const { props } = this.props;
        return props.drag.enabled && props.layout.flexWrap === "nowrap" && props.params.every(Boolean);
    }

    private canDrag(): boolean {
        const { store } = this.props;
        const client = store.view.page.parent as typeof store.view.page.parent & { isPreviewing?: boolean };
        return this.dragLayout() && (!client.isDesigner || client.isPreviewing === true);
    }

    componentDidUpdate(previous: Props) {
        const slots = this.controller?.slots;
        if (slots && (!sameOrder(slots, this.state) || !this.canDrag() ||
            previous.props.path !== this.props.props.path ||
            previous.props.keyProperty !== this.props.props.keyProperty ||
            previous.props.layout.flexDirection !== this.props.props.layout.flexDirection ||
            previous.props.drag.handle.enabled !== this.props.props.drag.handle.enabled ||
            previous.props.drag.handle.position !== this.props.props.drag.handle.position)) {
            this.controller?.cancel();
        }
    }

    componentWillUnmount() {
        this.controller?.cancel();
    }

    private begin = (event: React.PointerEvent<HTMLElement>, slot: number) => {
        if (!this.canDrag()) return;
        const { drag, layout } = this.props.props;
        if (!drag.handle.enabled && (event.target as Element).closest(
            "button,input,select,textarea,a,label,[contenteditable],[role=button],[role=slider],[role=checkbox],[role=combobox],[tabindex]"
        )) return;
        const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : drag.animationDuration;
        this.controller?.start(event, slot, layout.flexDirection || "row", drag.threshold, duration, this.commit);
    };

    private latestIdentity(rows: PlainObject[]): IdentityState {
        const orderHint = this.committing || this.state.orderHint;
        const hintApplied = orderHint && (JSON.stringify(rows) === orderHint.after || JSON.stringify(rows) !== orderHint.before);
        return reconcile(hintApplied ? orderHint!.identity : this.state, rows, this.props.props.keyProperty);
    }

    private commit = (slots: number[], fromIndex: number, toIndex: number, interaction: string) => {
        const { store, props, componentEvents } = this.props;
        const tree = store.props;
        // Re-read the live property tree on drop, including outputs received
        // during the gesture. Abort if membership or order changed.
        if (!this.canDrag() || !dragOptions(tree).enabled ||
            tree.readString("wrap", "nowrap") !== "nowrap" ||
            tree.readString("direction", "row") !== props.layout.flexDirection ||
            tree.readString("path", "") !== props.path || keyProperty(tree) !== props.keyProperty) return;
        const rows = tree.readArray("instances", []);
        const identity = this.latestIdentity(rows);
        if (!sameOrder(slots, identity) || !rows.every(validRow)) return;
        const instances = move(rows, fromIndex, toIndex);
        if (dragOptions(tree).updateInstances) {
            const encoded = tree.readEncoded("instances");
            // Keep the encoded array and individual property qualities.
            const reordered = { ...encoded, $a: move(encoded.$a, fromIndex, toIndex) };
            // Supply the actual permutation for equal/unkeyed rows, which a
            // value-based reconciliation alone cannot distinguish.
            const hint: OrderHint = {
                before: JSON.stringify(rows), after: JSON.stringify(instances),
                identity: { ...identity, slots: move(identity.slots, fromIndex, toIndex) }
            };
            this.committing = hint;
            try {
                tree.write("instances", reordered);
                this.setState({ orderHint: hint });
            } finally {
                this.committing = undefined;
            }
        }
        componentEvents.fireComponentEvent("onReorder", { fromIndex, toIndex, instances, interaction });
    };

    private writeOutput(slot: number, name: string, value: any) {
        const { store, props } = this.props;
        const tree = store.props;
        // The source may have changed before React receives the next reducer result.
        if (tree.readString("path", "") !== props.path ||
            keyProperty(tree) !== props.keyProperty) return;
        if (!name || /[.\[\]]/.test(name) || name === "instanceStyle" || name === "instancePosition") return;

        const rows = tree.readArray("instances", []);
        const latest = this.latestIdentity(rows);
        const index = latest.slots.findIndex(item => item.id === slot);
        const row = rows[index];
        if (!validRow(row) || Object.is(row[name], value)) return;
        const path = `instances[${index}].${name}`;
        // ViewStore emits encoded values without timestamps. Compare that same
        // representation so quality changes propagate and echoes do not.
        if (Object.prototype.hasOwnProperty.call(row, name) && value && typeof value === "object") {
            const current = Array.isArray(value.$) ? tree.readEncoded(path, false) : row[name];
            if (JSON.stringify(current) === JSON.stringify(value)) return;
        }
        tree.write(path, value);
    }

    render() {
        const { emit, store, props } = this.props;
        const { path, rows, params, layout, useDefaultViewWidth, useDefaultViewHeight } = props;
        const draggable = this.dragLayout();
        const interactive = this.canDrag();
        const { handle } = props.drag;
        const rootProps = emit({ classes: ["view-parent", "nc-draggable-flex-repeater"], style: layout });
        const parentPath = `${store.viewMountPath}$${store.addressPathString}`;
        return (
            <div {...rootProps}
                ref={this.rootRef(rootProps.ref)}
                onPointerDownCapture={event => {
                    this.controller?.resetClick();
                    if (rootProps.onPointerDownCapture) rootProps.onPointerDownCapture(event);
                }}
                onClickCapture={event => {
                    if (this.controller?.consumeClick()) {
                        event.stopPropagation();
                        event.preventDefault();
                    } else if (rootProps.onClickCapture) rootProps.onClickCapture(event);
                }}>
                {path && params.map((inputs, index) => {
                    if (!inputs) return null;
                    const slot = this.state.slots[index].id;
                    const mountPath = `${parentPath}[${slot}]`;
                    const style = rootStyle(props, rows[index]);
                    const icon = handle.icon;
                    const iconPath = icon.path || (icon.library && icon.name ? `${icon.library}/${icon.name}` : "");
                    const handleStyle = handle.style.toStyleProps();
                    return (
                        <div key={PageStore.instanceKeyFor(path, mountPath)}
                            data-slot={slot}
                            className={draggable
                                ? `nc-draggable-flex-repeater__item nc-draggable-flex-repeater__item--${handle.enabled ? handle.position : "whole"}`
                                : "nc-draggable-flex-repeater__item--contents"}
                            style={draggable ? itemLayout(style) : undefined}
                            onPointerDown={interactive && !handle.enabled ? event => this.begin(event, slot) : undefined}>
                            {draggable && handle.enabled && (
                                <button type="button" className={`nc-draggable-flex-repeater__handle ${handleStyle.className || ""}`}
                                    style={handleStyle.style}
                                    disabled={!interactive}
                                    aria-label={`Drag instance ${index + 1}`}
                                    onPointerDown={event => this.begin(event, slot)}
                                    onClick={event => event.stopPropagation()}>
                                    {iconPath && <IconRenderer path={iconPath} color={icon.color || "currentColor"} style={icon.style} />}
                                </button>
                            )}
                            <RepeaterInstance
                                store={store.view.page.parent}
                                parent={store}
                                resourcePath={path}
                                mountPath={mountPath}
                                params={inputs}
                                rootStyle={draggable ? contentStyle(style) : style}
                                useDefaultWidth={useDefaultViewWidth}
                                useDefaultHeight={useDefaultViewHeight}
                                onOutput={(name, value) => this.writeOutput(slot, name, value)}
                            />
                        </div>
                    );
                })}
            </div>
        );
    }
}

export class DraggableFlexRepeaterMeta implements ComponentMeta {
    readonly focusRootOnly = true;

    getComponentType(): string {
        return COMPONENT_TYPE;
    }

    getViewComponent(): PComponent {
        return DraggableFlexRepeater;
    }

    getDefaultSize(): SizeObject {
        return { width: 320, height: 320 };
    }

    getPropsReducer(tree: PropertyTree): RepeaterProps {
        const rows = tree.readArray("instances", []);
        const { grow = 1, shrink = 1, basis = 0 } = tree.readObject<Position>("elementPosition", {});
        return {
            path: tree.readString("path", ""),
            keyProperty: keyProperty(tree),
            drag: dragOptions(tree),
            rows,
            params: rows.map((row, index) => {
                if (!validRow(row)) return null;
                // Preserve Perspective's encoded parameter values, including qualities and dates.
                const { instanceStyle, instancePosition, ...inputs } = tree.readEncoded(`instances[${index}]`);
                return { index, ...inputs };
            }),
            layout: {
                flexDirection: tree.readString("direction", "row") as React.CSSProperties["flexDirection"],
                flexWrap: tree.readString("wrap", "nowrap") as React.CSSProperties["flexWrap"],
                justifyContent: tree.readString("justify", "flex-start"),
                alignItems: tree.readString("alignItems", "stretch"),
                alignContent: tree.readString("alignContent", "stretch")
            },
            useDefaultViewWidth: tree.readBoolean("useDefaultViewWidth", true),
            useDefaultViewHeight: tree.readBoolean("useDefaultViewHeight", true),
            elementPosition: { grow, shrink, basis },
            elementStyle: tree.readStyle("elementStyle")
        };
    }
}
