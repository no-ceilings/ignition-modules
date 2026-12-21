package io.noceilings.ignition.perspective.components.common.display;

import com.inductiveautomation.ignition.common.gson.JsonObject;
import com.inductiveautomation.ignition.common.jsonschema.JsonSchema;
import com.inductiveautomation.perspective.common.api.ComponentDescriptor;
import com.inductiveautomation.perspective.common.api.ComponentDescriptorImpl;
import com.inductiveautomation.perspective.common.api.ComponentEventDescriptor;
import io.noceilings.ignition.perspective.components.common.Config;
import io.noceilings.ignition.perspective.components.common.ResourceUtils;

import java.util.List;
import java.util.Map;

public class DraggableFlexRepeater {
    public static final String COMPONENT_ID = "noceilings.display.draggableFlexRepeater";
    public static final JsonSchema SCHEMA = JsonSchema.parse(
        Config.class.getResourceAsStream("/draggableFlexRepeater.props.json")
    );
    public static final List<ComponentEventDescriptor> EVENTS = ResourceUtils.getEvents(
        Config.class.getResourceAsStream("/draggableFlexRepeater.events.json")
    );
    private static final Map<String, JsonObject> VARIANTS = ResourceUtils.getVariants(
        Config.class.getResourceAsStream("/draggableFlexRepeater.variants.json")
    );

    public static final ComponentDescriptor DESCRIPTOR = ComponentDescriptorImpl.ComponentBuilder.newBuilder()
        .setPaletteCategory("embedding")
        .setId(COMPONENT_ID)
        .setModuleId(Config.MODULE_ID)
        .setSchema(SCHEMA)
        .setName("Draggable Flex Repeater")
        .addPaletteEntry("", "Draggable Flex Repeater", "Repeat a view for each item in a flexible layout.", null, null)
        .addPaletteEntry("Row", "Row", "Repeat views horizontally.", null, VARIANTS.get("row"))
        .addPaletteEntry("Column", "Column", "Repeat views vertically.", null, VARIANTS.get("column"))
        .setDefaultMetaName("DraggableFlexRepeater")
        .setResources(Config.BROWSER_RESOURCES)
        .setEvents(EVENTS)
        .build();
}
