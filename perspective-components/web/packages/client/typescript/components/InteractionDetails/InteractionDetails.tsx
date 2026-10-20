import * as React from 'react';

import {
    Component,
    ComponentMeta,
    ComponentProps,
    IconRenderer,
    LayoutBuilder,
    layoutCallbackCreator,
    PComponent,
    PropertyTree,
    QualifiedValue,
    SizeObject,
    Theming
} from '@inductiveautomation/perspective-client';

import {
    createInteraction,
    InteractionEventName,
    InteractionEventOutput,
    TargetElementRule
} from './interactions';

export const COMPONENT_TYPE = "noceilings.container.interactionDetails";

export interface InteractionDetailsProps {
    direction: "row" | "row-reverse" | "column" | "column-reverse";
    alignItems: string;
    alignContent: string;
    justify: string;
    wrap: "nowrap" | "wrap" | "wrap-reverse";

    targetMode: "attribute" | "element";
    targetAttributes: string[];
    targetElements: TargetElementRule[];

    enabledEvents: {
        onClick: boolean;
        onDoubleClick: boolean;
        onMouseDown: boolean;
        onMouseEnter: boolean;
        onMouseLeave: boolean;
        onMouseMove: boolean;
        onMouseOver: boolean;
        onMouseOut: boolean;
        onMouseUp: boolean;
    };

    interactions: {
        onClick?: InteractionEventOutput;
        onDoubleClick?: InteractionEventOutput;
        onMouseDown?: InteractionEventOutput;
        onMouseEnter?: InteractionEventOutput;
        onMouseLeave?: InteractionEventOutput;
        onMouseMove?: InteractionEventOutput;
        onMouseOver?: InteractionEventOutput;
        onMouseOut?: InteractionEventOutput;
        onMouseUp?: InteractionEventOutput;
    };
}

export class InteractionDetails extends Component<
    ComponentProps<InteractionDetailsProps>,
    any
> {
    handleInteraction = (
        eventName: InteractionEventName,
        event: React.MouseEvent
    ) => {
        const { props } = this.props;

        const interaction = createInteraction(
            event,
            props.targetAttributes,
            props.targetMode,
            props.targetElements,
            event.currentTarget as Element
        );

        // Component events are emitted even for {}; only state writes are gated below.
        this.props.componentEvents.fireComponentEvent(
            eventName,
            interaction
        );

        if (!props.enabledEvents?.[eventName] || Object.keys(interaction).length === 0){
            return;
        }

        const interactions = {
            ...props.interactions,
            [eventName]: interaction
        };

        this.props.store.props.write(
            "interactions",
            new QualifiedValue(interactions)
        );
    };

    render() {
        const { store, props } = this.props;

        const emittedProps = this.props.emit({
            classes: [
                "flex-container",
                "responsive-container",
                "ia_container--primary"
            ]
        });

        const style = {
            ...emittedProps.style,
            flexDirection: props.direction,
            justifyContent: props.justify,
            alignItems: props.alignItems,
            alignContent: props.alignContent,
            flexWrap: props.wrap
        };

        return (
            <div
                {...emittedProps}
                style={style}
                // Root handlers observe child interactions through React event propagation.
                onClick={(event) =>
                    this.handleInteraction("onClick", event)
                }
                onDoubleClick={(event) =>
                    this.handleInteraction("onDoubleClick", event)
                }
                onMouseDown={(event) =>
                    this.handleInteraction("onMouseDown", event)
                }
                onMouseEnter={(event) =>
                    this.handleInteraction("onMouseEnter", event)
                }
                onMouseLeave={(event) =>
                    this.handleInteraction("onMouseLeave", event)
                }
                onMouseMove={(event) =>
                    this.handleInteraction("onMouseMove", event)
                }
                onMouseOver={(event) =>
                    this.handleInteraction("onMouseOver", event)
                }
                onMouseOut={(event) =>
                    this.handleInteraction("onMouseOut", event)
                }
                onMouseUp={(event) =>
                    this.handleInteraction("onMouseUp", event)
                }
            >
                {store.children.map((componentStore, index) => {
                    const Component = componentStore.getComponent();

                    const buildLayout: LayoutBuilder = () => {
                        const { position } = componentStore;
                        const style: React.CSSProperties = {};

                        if (position) {
                            const grow = position.read("grow");
                            const shrink = position.read("shrink");
                            const basis = position.read("basis");
                            const display = position.readBoolean(
                                "display",
                                true
                            );

                            if (grow !== undefined) {
                                style.flexGrow = grow;
                            }

                            if (shrink !== undefined) {
                                style.flexShrink = shrink;
                            }

                            if (basis !== undefined) {
                                style.flexBasis = basis;
                            }

                            if (!display) {
                                style.display = "none";
                            }
                        }

                        return style;
                    };

                    const layout =
                        layoutCallbackCreator.forStyle(buildLayout);

                    return (
                        <Component
                            key={`component-${index}`}
                            layout={layout}
                        />
                    );
                })}

                {this.props.deepSelected &&
                    store.children.length === 0 && (
                        <div
                            className={`add-child-wrapper ${Theming.Designing.Container.ADD_CHILD}`}
                        >
                            <IconRenderer
                                path="material/add_box"
                                size={22}
                                color="currentColor"
                                otherProps={{
                                    className:
                                        "add-child-icon material-icons md-22"
                                }}
                            />

                            <div className="add-child-message">
                                Drag a component into the container
                            </div>
                        </div>
                    )}
            </div>
        );
    }
}

export class InteractionDetailsMeta implements ComponentMeta {
    isContainer = true;
    isDeepSelectable = true;

    getComponentType(): string {
        return COMPONENT_TYPE;
    }

    getViewComponent(): PComponent {
        return InteractionDetails;
    }

    getDefaultSize(): SizeObject {
        return {
            width: 360,
            height: 360
        };
    }

    getPropsReducer(tree: PropertyTree): InteractionDetailsProps {
        return {
            direction: tree.readString("direction") as
                "row" |
                "row-reverse" |
                "column" |
                "column-reverse",

            alignItems: tree.readString("alignItems"),
            alignContent: tree.readString("alignContent"),
            justify: tree.readString("justify"),

            wrap: tree.readString("wrap") as
                "nowrap" |
                "wrap" |
                "wrap-reverse",

            targetMode: (tree.readString("targetMode") || "attribute") as "attribute" | "element",
            targetElements: tree.readArray("targetElements") as TargetElementRule[],

            targetAttributes: tree.readArray(
                "targetAttributes"
            ) as string[],

            enabledEvents: tree.readObject(
                "enabledEvents"
            ) as InteractionDetailsProps["enabledEvents"],

            interactions: tree.readObject(
                "interactions"
            ) as InteractionDetailsProps["interactions"]
        };
    }
}
