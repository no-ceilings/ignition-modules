package io.noceilings.perspective.scripts.common;

import com.inductiveautomation.perspective.common.api.BrowserResource;
import java.util.Set;

public final class Config {
    public static final String MODULE_ID = "io.noceilings.perspective.scripts";
    public static final String URL_ALIAS = "noceilings-perspective-scripts";
    public static final Set<BrowserResource> BROWSER_RESOURCES =
        Set.of(
            new BrowserResource(
                "noceilings-perspective-scripts-js",
                String.format("/res/%s/%s.js", URL_ALIAS, URL_ALIAS),
                BrowserResource.ResourceType.JS
            )
        );
}