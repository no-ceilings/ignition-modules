package io.noceilings.ignition.perspective.components.common;

import com.inductiveautomation.perspective.common.api.BrowserResource;
import com.inductiveautomation.perspective.common.api.ComponentDescriptor;
import com.inductiveautomation.perspective.common.api.ComponentDescriptorImpl;
import java.util.Set;

/**
 * Describes the component to the Java registry so the gateway and designer know to look for the front end elements.
 * In a 'common' scope so that it's referencable by both gateway and designer.
 */
public class DesignerBrowserResources {

    // unique ID of the component which perfectly matches that provided in the javascript's ComponentMeta implementation
    public static String COMPONENT_ID = "noceilings.designerResources";
    public static final Set<BrowserResource> BROWSER_RESOURCES =
        Set.of(
                new BrowserResource(
                        "no-ceilings-components-css",
                        String.format("/res/%s/no-ceilings-designer-components.css", Config.URL_ALIAS),
                        BrowserResource.ResourceType.CSS
                ),
                new BrowserResource(
                        "no-ceilings-designer-components-js",
                        String.format("/res/%s/no-ceilings-designer-components.js", Config.URL_ALIAS),
                        BrowserResource.ResourceType.JS
                )
        );

    public static ComponentDescriptor DESCRIPTOR = ComponentDescriptorImpl.ComponentBuilder.newBuilder()
        .setPaletteCategory(Config.COMPONENT_CATEGORY)
        .setId(COMPONENT_ID)
        .setModuleId(Config.MODULE_ID)
        .setName("No Ceilings Designer Resources")
        .setDefaultMetaName("DesignerResources")
        .setResources(BROWSER_RESOURCES)
        .build();
}
