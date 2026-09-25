import Perspective from '@inductiveautomation/perspective-client';

import {
    ContainerDesignDelegate,
    DesignerComponentStore,
    InteractionRegistry,
    PreferredLocation,
    SelectionStore
} from '@inductiveautomation/perspective-designer';

const COMPONENT_TYPE = "noceilings.container.interactionDetails";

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
}

InteractionRegistry.registerInteractionDelegates(
    new  InteractionDetailsComponentDesignDelegate()
);

// if (window.hasOwnProperty('PerspectiveDesigner')) {
//     InteractionRegistry.registerInteractionDelegates(
//         new  InteractionDetailsComponentDesignDelegate()
//     );
// }