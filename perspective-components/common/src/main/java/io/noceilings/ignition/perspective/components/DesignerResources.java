package io.noceilings.ignition.perspective.components;

import com.inductiveautomation.perspective.common.api.ComponentDescriptor;
import com.inductiveautomation.perspective.common.api.ComponentDescriptorImpl;

/**
 * Describes the component to the Java registry so the gateway and designer know to look for the front end elements.
 * In a 'common' scope so that it's referencable by both gateway and designer.
 */
public class DesignerResources {

    // unique ID of the component which perfectly matches that provided in the javascript's ComponentMeta implementation
    public static String COMPONENT_ID = "noceilings.designerResources";

    public static ComponentDescriptor DESCRIPTOR = ComponentDescriptorImpl.ComponentBuilder.newBuilder()
        .setPaletteCategory(Config.COMPONENT_CATEGORY)
        .setId(COMPONENT_ID)
        .setModuleId(Config.MODULE_ID)
        .setName("No Ceilings Designer Resources")
        .setDefaultMetaName("DesignerResources")
        .setResources(Config.DESIGNER_RESOURCES)
        .build();
}
