package io.noceilings.ignition.perspective.components.common.input;

import com.inductiveautomation.ignition.common.jsonschema.JsonSchema;
import com.inductiveautomation.perspective.common.api.ComponentDescriptor;
import com.inductiveautomation.perspective.common.api.ComponentDescriptorImpl;
import com.inductiveautomation.perspective.common.api.ComponentEventDescriptor;
import io.noceilings.ignition.perspective.components.common.Config;
import io.noceilings.ignition.perspective.components.common.ResourceUtils;

import java.util.List;

public class CopyToClipboard {
    public static final String COMPONENT_ID = "noceilings.input.copyToClipboard";
    public static final JsonSchema SCHEMA = JsonSchema.parse(
        Config.class.getResourceAsStream("/copyToClipboard.props.json")
    );
    public static final List<ComponentEventDescriptor> EVENTS = ResourceUtils.getEvents(
        Config.class.getResourceAsStream("/copyToClipboard.events.json")
    );

    public static final ComponentDescriptor DESCRIPTOR = ComponentDescriptorImpl.ComponentBuilder.newBuilder()
        .setPaletteCategory("input")
        .setId(COMPONENT_ID)
        .setModuleId(Config.MODULE_ID)
        .setSchema(SCHEMA)
        .setName("Copy to Clipboard")
        .addPaletteEntry("", "Copy to Clipboard", "Copies configured text to the browser clipboard.", null, null)
        .setDefaultMetaName("CopyToClipboard")
        .setResources(Config.BROWSER_RESOURCES)
        .setEvents(EVENTS)
        .build();
}
