package io.noceilings.ignition.perspective.components.container;

import com.inductiveautomation.perspective.common.api.ComponentDescriptor;
import com.inductiveautomation.perspective.common.api.ComponentDescriptorImpl;
import com.inductiveautomation.ignition.common.jsonschema.JsonSchema;
import io.noceilings.ignition.perspective.components.Config;
/**
 * Describes the component to the Java registry so the gateway and designer know to look for the front end elements.
 * In a 'common' scope so that it's referencable by both gateway and designer.
 */
public class InteractionDetails {

    // unique ID of the component which perfectly matches that provided in the javascript's ComponentMeta implementation
    public static String COMPONENT_ID = "noceilings.container.interactionDetails";

    /**
     * The schema provided with the component descriptor. Use a schema instead of a plain JsonObject because it gives
     * us a little more type information, allowing the designer to highlight mismatches where it can detect them.
     */
    public static JsonSchema SCHEMA =
            JsonSchema.parse(Config.class.getResourceAsStream("/interactionDetails.props.json"));

    /**
     * Components register with the Java side ComponentRegistry but providing a ComponentDescriptor.  Here we
     * build the descriptor for this one component. Icons on the component palette are optional.
     */

    public static ComponentDescriptor DESCRIPTOR = ComponentDescriptorImpl.ComponentBuilder.newBuilder()
        .setPaletteCategory(Config.COMPONENT_CATEGORY)
        .setId(COMPONENT_ID)
        .setModuleId(Config.MODULE_ID)
        .setSchema(SCHEMA) //  this could alternatively be created purely in Java if desired
        .setName("No Ceilings Interaction Details Container")
        .addPaletteEntry("", "Interaction Details", "A simple event listening container.", null, null)
        .setDefaultMetaName("NoCeilingsInteractionDetailsContainer")
        .setResources(Config.BROWSER_RESOURCES)
        .build();
}
