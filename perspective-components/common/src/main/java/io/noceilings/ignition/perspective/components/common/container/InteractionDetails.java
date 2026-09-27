package io.noceilings.ignition.perspective.components.common.container;

import com.inductiveautomation.ignition.common.gson.JsonObject;
import com.inductiveautomation.perspective.common.api.ComponentDescriptor;
import com.inductiveautomation.perspective.common.api.ComponentDescriptorImpl;
import com.inductiveautomation.ignition.common.jsonschema.JsonSchema;
import com.inductiveautomation.perspective.common.api.ComponentEventDescriptor;
import io.noceilings.ignition.perspective.components.common.Config;
import io.noceilings.ignition.perspective.components.common.DelegatingComponentDescriptor;
import io.noceilings.ignition.perspective.components.common.ResourceUtils;

import javax.annotation.Nonnull;
import java.util.List;
import java.util.Optional;

import static io.noceilings.ignition.perspective.components.common.ResourceUtils.loadEvents;

/**
 * Describes the component to the Java registry so the gateway and designer know to look for the front end elements.
 * In a 'common' scope so that it's referencable by both gateway and designer.
 */
public class InteractionDetails {

    public static String COMPONENT_ID =
            "noceilings.container.interactionDetails";

    public static JsonSchema SCHEMA = JsonSchema.parse(Config.class.getResourceAsStream("/interactionDetails.props.json"));
    public static List<ComponentEventDescriptor> EVENTS = loadEvents(Config.class.getResourceAsStream("/interactionDetails.events.json" ));

    public static JsonObject COLUMN_VARIANT_PROPS;
    public static JsonObject ROW_VARIANT_PROPS;

    static {
        ROW_VARIANT_PROPS = new JsonObject();
        ROW_VARIANT_PROPS.addProperty("direction", "row");

        COLUMN_VARIANT_PROPS = new JsonObject();
        COLUMN_VARIANT_PROPS.addProperty("direction", "column");
    }

    public static ComponentDescriptor DEFAULT_DESCRIPTOR = ComponentDescriptorImpl.ComponentBuilder.newBuilder()
        .setPaletteCategory("container")
        .setId(COMPONENT_ID)
        .setModuleId(Config.MODULE_ID)
        .setSchema(SCHEMA)
        .setName("Interaction Details Container")
        .addPaletteEntry(
                "",
                "Interaction Details",
                "A simple event listening container.",
                null,
                null
        )
        .addPaletteEntry(
                "Row",
                "Row",
                "A simple event listening container.",
                null,
                ROW_VARIANT_PROPS
        )
        .addPaletteEntry(
                "Column",
                "Column",
                "A simple event listening container.",
                null,
                COLUMN_VARIANT_PROPS
        )
        .setDefaultMetaName("InteractionDetailsContainer")
        .setResources(Config.BROWSER_RESOURCES)
        .setEvents(EVENTS)
        .build();

    public static ComponentDescriptor DESCRIPTOR =
        new DelegatingComponentDescriptor(DEFAULT_DESCRIPTOR) {
            @Nonnull
            @Override
            public Optional<JsonObject> childPositionDefaults() {
                return Optional.of(
                        ResourceUtils.getJson(
                                Config.class.getResourceAsStream(
                                        "/interactionDetails.childPositionDefaults.json"
                                )
                        )
                );
            }
        };
}