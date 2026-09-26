package io.noceilings.ignition.perspective.components.common.container;

import com.inductiveautomation.ignition.common.gson.JsonObject;
import com.inductiveautomation.perspective.common.api.ComponentDescriptor;
import com.inductiveautomation.perspective.common.api.ComponentDescriptorImpl;
import com.inductiveautomation.ignition.common.jsonschema.JsonSchema;
import io.noceilings.ignition.perspective.components.common.Config;
import io.noceilings.ignition.perspective.components.common.DelegatingComponentDescriptor;
import io.noceilings.ignition.perspective.components.common.ResourceUtils;

import javax.annotation.Nonnull;
import java.util.Optional;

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

    public static JsonObject COLUMN_VARIANT_PROPS = ResourceUtils.getJson(
        Config.class.getResourceAsStream("/interactionDetails.column.props.json")
    );

    public static JsonObject ROW_VARIANT_PROPS = ResourceUtils.getJson(
            Config.class.getResourceAsStream("/interactionDetails.row.props.json")
    );
    /**
     * Components register with the Java side ComponentRegistry but providing a ComponentDescriptor.  Here we
     * build the descriptor for this one component. Icons on the component palette are optional.
     */

    public static ComponentDescriptor INIT_DESCRIPTOR = ComponentDescriptorImpl.ComponentBuilder.newBuilder()
        .setPaletteCategory("container")
        .setId(COMPONENT_ID)
        .setModuleId(Config.MODULE_ID)
        .setSchema(SCHEMA) //  this could alternatively be created purely in Java if desired
        .setName("Interaction Details Container")
        .addPaletteEntry("", "Interaction Details", "A simple event listening container.", null, null)
        .addPaletteEntry("Row", "Row", "A simple event listening container.", null, ROW_VARIANT_PROPS)
        .addPaletteEntry("Column", "Column", "A simple event listening container.", null, COLUMN_VARIANT_PROPS)
        .setDefaultMetaName("InteractionDetailsContainer")
        .setResources(Config.BROWSER_RESOURCES)
        .build();

    public static ComponentDescriptor DESCRIPTOR = new DelegatingComponentDescriptor(INIT_DESCRIPTOR){
        @Nonnull
        @Override
        public Optional<JsonObject> childPositionDefaults() {
            return Optional.of(ResourceUtils.getJson(
                    Config.class.getResourceAsStream(
                            "/interactionDetails.childPositionDefaults.json" )
            ));
        }
    };
}
