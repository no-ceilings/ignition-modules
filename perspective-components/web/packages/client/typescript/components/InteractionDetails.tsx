import * as React from 'react';

import {
    Component,
    ComponentMeta,
    ComponentProps,
    PComponent,
    PropertyTree,
    SizeObject,
    LayoutBuilder,
    layoutCallbackCreator
} from '@inductiveautomation/perspective-client';

export const COMPONENT_TYPE = "noceilings.container.interactionDetails";

export interface InteractionDetailsProps {
}

export class InteractionDetails extends Component<ComponentProps<InteractionDetailsProps>, any> {
    render() {
        const { style, ...emittedProps } = this.props.emit();

        return (
            <div {...emittedProps} {...this.props.props}>
                {this.props.store.children && this.props.store.children.length === 0 && (
                    <div>
                        <p>Drop components here</p>
                    </div>
                )}

                {this.props.store.children.map((componentStore, index) => {
                    const Component = componentStore.getComponent();

                    const buildLayout: LayoutBuilder = () => ({});
                    const layout = layoutCallbackCreator.forStyle(buildLayout);

                    return (
                        <Component
                            key={index}
                            layout={layout}
                        />
                    );
                })}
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
        return {};
    }
}