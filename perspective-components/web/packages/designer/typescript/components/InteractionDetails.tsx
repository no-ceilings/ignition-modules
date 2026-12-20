import Perspective from '@inductiveautomation/perspective-client';

import {
    ContainerDesignDelegate,
    DesignerComponentStore,
    InteractionRegistry,
    PreferredLocation,
    SelectionStore
} from '@inductiveautomation/perspective-designer';

const COMPONENT_TYPE = "noceilings.container.interactionDetails";
const FLEX_COMPONENT_TYPE = "ia.container.flex";

export class InteractionDetailsComponentDesignDelegate implements ContainerDesignDelegate {
    type: string = COMPONENT_TYPE;
    isContainer: true = true;

    addNewComponents(
        compDefs: Perspective.ComponentDefinition[],
        selection: SelectionStore,
        dropContainer: DesignerComponentStore,
        preferredLocation?: PreferredLocation
    ): Perspective.ComponentInstanceDef[] {
        return compDefs.map((compDef) => ({
            component: compDef,
            addressPath: dropContainer._addComponent(compDef)
        }));
    }

    createHandles(selection: SelectionStore) {
        return InteractionRegistry
            .getContainerDelegate(FLEX_COMPONENT_TYPE)
            ?.createHandles?.(selection) ?? [];
    }

    onMove(
        ...args: Parameters<NonNullable<ContainerDesignDelegate["onMove"]>>
    ) {
        InteractionRegistry
            .getContainerDelegate(FLEX_COMPONENT_TYPE)
            ?.onMove?.(...args);
    }
}

InteractionRegistry.registerInteractionDelegates(
    new InteractionDetailsComponentDesignDelegate()
);