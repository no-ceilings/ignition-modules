package com.noceilings.clipboard.gateway;

import com.inductiveautomation.ignition.common.licensing.LicenseState;
import com.inductiveautomation.ignition.common.script.ScriptManager;
import com.inductiveautomation.ignition.common.script.hints.PropertiesFileDocProvider;
import com.inductiveautomation.ignition.gateway.model.AbstractGatewayModuleHook;
import com.inductiveautomation.ignition.gateway.model.GatewayContext;
import com.inductiveautomation.perspective.common.PerspectiveModule;
import com.inductiveautomation.perspective.common.api.BrowserResource;
import com.inductiveautomation.perspective.common.api.ComponentDescriptor;
import com.inductiveautomation.perspective.common.api.ComponentDescriptorImpl;
import com.inductiveautomation.perspective.common.api.ComponentRegistry;
import com.inductiveautomation.perspective.gateway.GatewayHook.PerspectiveGatewayContext;
import com.inductiveautomation.perspective.gateway.api.PerspectiveContext;
import com.noceilings.clipboard.common.ClipboardResources;
import com.noceilings.clipboard.gateway.scripting.ClipboardFunctions;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.lang.reflect.Field;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

public class GatewayHook extends AbstractGatewayModuleHook {
    private static final Logger LOGGER = LoggerFactory.getLogger(ClipboardResources.SHORT_MODULE_ID);
    private static final String FAKE_COMPONENT_PREFIX = "noceilings.clipboard.resource.";

    private GatewayContext context;
    private ComponentRegistry componentRegistry;
    private final Map<String, Set<BrowserResource>> originalResources = new HashMap<>();
    private String fakeComponentId;

    @Override
    public void setup(GatewayContext context) {
        this.context = context;
    }

    @Override
    public void startup(LicenseState activationState) {
        PerspectiveGatewayContext perspectiveContext =
            (PerspectiveGatewayContext) PerspectiveContext.get(context);

        componentRegistry = perspectiveContext.getComponentRegistry();

        injectResources();
        refreshRegistry();
    }

    @Override
    public void shutdown() {
        removeResources();
        context = null;
        componentRegistry = null;
    }

    @Override
    public Optional<String> getMountedResourceFolder() {
        return Optional.of("mounted");
    }

    @Override
    public boolean isFreeModule() {
        return true;
    }
    @Override
    public Optional<String> getMountPathAlias() {
        return Optional.of(ClipboardResources.SHORT_MODULE_ID);
    }

    @Override
    public void initializeScriptManager(ScriptManager manager) {
        manager.addScriptModule(
            "system.noceilings",
            new ClipboardFunctions(context),
            new PropertiesFileDocProvider()
        );
    }

    private void injectResources() {
        for (ComponentDescriptor descriptor : componentRegistry.get().values()) {
            if (!PerspectiveModule.MODULE_ID.equals(descriptor.moduleId())) {
                continue;
            }

            Set<BrowserResource> resources = new HashSet<>(descriptor.browserResources());
            originalResources.put(descriptor.id(), new HashSet<>(resources));
            resources.addAll(ClipboardResources.REQUIRED_RESOURCES);
            setBrowserResources(descriptor, resources);
        }
    }

    private void removeResources() {
        if (componentRegistry == null) {
            return;
        }

        for (Map.Entry<String, Set<BrowserResource>> entry : originalResources.entrySet()) {
            ComponentDescriptor descriptor = componentRegistry.find(entry.getKey()).orElse(null);
            if (descriptor != null) {
                setBrowserResources(descriptor, entry.getValue());
            }
        }

        if (fakeComponentId != null) {
            componentRegistry.removeComponent(fakeComponentId);
            fakeComponentId = null;
        }

        originalResources.clear();
    }

    private void refreshRegistry() {
        fakeComponentId = FAKE_COMPONENT_PREFIX + UUID.randomUUID();

        ComponentDescriptor fakeComponent = ComponentDescriptorImpl.ComponentBuilder
            .newBuilder()
            .setId(fakeComponentId)
            .setResources(ClipboardResources.REQUIRED_RESOURCES)
            .build();

        componentRegistry.registerComponent(fakeComponent);
        componentRegistry.removeComponent(fakeComponentId);
    }

    private static void setBrowserResources(
        ComponentDescriptor descriptor,
        Set<BrowserResource> resources
    ) {
        try {
            Field field = ComponentDescriptorImpl.class.getDeclaredField("browserResources");
            field.setAccessible(true);
            field.set(descriptor, resources);
        } catch (NoSuchFieldException | IllegalAccessException e) {
            LOGGER.error(
                "Failed to set browser resources for Perspective component descriptor {}.",
                descriptor.id(),
                e
            );
            throw new RuntimeException("Failed to set Perspective browser resources.", e);
        }
    }
}
