package com.noceilings.clipboard.common;

import com.inductiveautomation.perspective.common.api.BrowserResource;

import java.util.Collections;
import java.util.Set;

public final class ClipboardResources {
    public static final String SHORT_MODULE_ID = "noceilings-clipboard";
    public static final String COPY_PROTOCOL = "noceilings-copy-to-clipboard";

    public static final BrowserResource JS_RESOURCE = new BrowserResource(
        "noceilings-clipboard-client-js",
        "/res/" + SHORT_MODULE_ID + "/noceilings-clipboard.js",
        BrowserResource.ResourceType.JS
    );

    public static final Set<BrowserResource> REQUIRED_RESOURCES =
        Collections.singleton(JS_RESOURCE);

    private ClipboardResources() {
    }
}