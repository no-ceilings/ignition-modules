package io.noceilings.ignition.perspective.components;

import com.inductiveautomation.perspective.common.api.BrowserResource;

import java.util.Set;

public class Config {

    public static final String MODULE_ID = "io.noceilings.ignition.perspective.components";
    public static final String URL_ALIAS = "no-ceilings-components";
    public static final String COMPONENT_CATEGORY = "No Ceilings";
    public static final Set<BrowserResource> BROWSER_RESOURCES =
        Set.of(
            new BrowserResource(
                "no-ceilings-components-js",
                String.format("/res/%s/%s.js", URL_ALIAS, URL_ALIAS),
                BrowserResource.ResourceType.JS
            ),
            new BrowserResource(
                "no-ceilings-components-css",
                String.format("/res/%s/%s.css", URL_ALIAS, URL_ALIAS),
                BrowserResource.ResourceType.CSS
            )
        );
    public static final Set<BrowserResource> DESIGNER_RESOURCES =
        Set.of(
            new BrowserResource(
                    "no-ceilings-components-css",
                    String.format("/res/%s/no-ceilings-designer-components.css", URL_ALIAS),
                    BrowserResource.ResourceType.CSS
            ),
            new BrowserResource(
                    "no-ceilings-designer-components-js",
                    String.format("/res/%s/no-ceilings-designer-components.js", URL_ALIAS),
                    BrowserResource.ResourceType.JS
            )
        );
}
