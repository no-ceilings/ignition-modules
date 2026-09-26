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
    SizeObject,
    Theming
} from '@inductiveautomation/perspective-client';

export const COMPONENT_TYPE = "noceilings.container.interactionDetails";

export interface InteractionDetailsProps {
    direction: "row" | "column";
    alignItems: string;
    alignContent: string;
    justify: string;
    wrap: "nowrap" | "wrap" | "wrap-reverse";
}

export class InteractionDetails extends Component<
    ComponentProps<InteractionDetailsProps>,
    any
> {
    render() {
        const { store, props } = this.props;
        const emittedProps = this.props.emit({classes: ["flex-container","responsive-container","ia_container--primary"]});

        const style = {
            ...emittedProps.style,
            flexDirection: props.direction,
            justifyContent: props.justify,
            alignItems: props.alignItems,
            alignContent: props.alignContent,
            flexWrap: props.wrap
        };


        return (
            <div {...emittedProps} style={style}>
                {store.children.map((componentStore, index) => {
                    const Component = componentStore.getComponent();

                    const buildLayout: LayoutBuilder = () => {
                        const { position } = componentStore;
                        const style: React.CSSProperties = {};

                        if (position) {
                            const grow = position.read("grow");
                            const shrink = position.read("shrink");
                            const basis = position.read("basis");
                            const display = position.readBoolean("display", true);

                            if (grow !== undefined) style.flexGrow = grow;
                            if (shrink !== undefined) style.flexShrink = shrink;
                            if (basis !== undefined) style.flexBasis = basis;
                            if (!display) style.display = "none";
                        }

                        return style;
                    };

                    const layout = layoutCallbackCreator.forStyle(buildLayout);

                    return (
                        <Component
                            key={`component-${index}`}
                            layout={layout}
                        />
                    );
                })}

                {this.props.deepSelected && store.children.length === 0 && (
                    <div
                        className={`add-child-wrapper ${Theming.Designing.Container.ADD_CHILD}`}
                    >
                        <IconRenderer
                            path="material/add_box"
                            size={22}
                            color="currentColor"
                            otherProps={{
                                className: "add-child-icon material-icons md-22"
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
            direction: tree.readString("direction") as "row" | "column",
            alignItems: tree.readString("alignItems"),
            alignContent: tree.readString("alignContent"),
            justify: tree.readString("justify"),
            wrap: tree.readString("wrap") as "nowrap" | "wrap" | "wrap-reverse"
        };
    }
}