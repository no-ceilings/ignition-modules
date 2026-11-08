package io.noceilings.perspective.scripts.gateway;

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
import com.inductiveautomation.perspective.gateway.api.PerspectiveContext;
import io.noceilings.perspective.scripts.common.Config;
import io.noceilings.perspective.scripts.gateway.scripting.ClipboardFunctions;
import io.noceilings.perspective.scripts.gateway.scripting.SeleniumFunctions;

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
    private static final Logger LOGGER = LoggerFactory.getLogger("noceilings.perspective.scripts.gateway");
    private static final String COMPONENT_PREFIX = "io.noceilings.perspective.scripts.gateway.";

    private final SeleniumFunctions seleniumFunctions = new SeleniumFunctions();
    private GatewayContext gatewayContext;
    private PerspectiveContext perspectiveContext;
    private ComponentRegistry componentRegistry;
    private final Map<String, Set<BrowserResource>> originalResources = new HashMap<>();
    private String componentId;

    @Override
    public void setup(GatewayContext context) {
        this.gatewayContext = context;
        LOGGER.info("Setting up NoCeilings Perspective Scripts module.");
    }

    @Override
    public void startup(LicenseState activationState) {
        this.perspectiveContext = PerspectiveContext.get(this.gatewayContext);
        this.componentRegistry = this.perspectiveContext.getComponentRegistry();

        injectResources();
        refreshRegistry();
    }

    @Override
    public void shutdown() {
        removeResources();
        gatewayContext = null;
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
        return Optional.of(Config.URL_ALIAS);
    }

    @Override
    public void initializeScriptManager(ScriptManager manager) {
        manager.addScriptModule("system.noceilings.selenium", seleniumFunctions);
        manager.addScriptModule(
            "system.noceilings.perspective",
            new ClipboardFunctions(gatewayContext),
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
            resources.addAll(Config.BROWSER_RESOURCES);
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

        if (componentId != null) {
            componentRegistry.removeComponent(componentId);
            componentId = null;
        }

        originalResources.clear();
    }

    private void refreshRegistry() {
        componentId = COMPONENT_PREFIX + UUID.randomUUID();

        ComponentDescriptor component = ComponentDescriptorImpl.ComponentBuilder
                .newBuilder()
                .setId(componentId)
                .setResources(Config.BROWSER_RESOURCES)
                .build();

        componentRegistry.registerComponent(component);
        componentRegistry.removeComponent(componentId);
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
            LOGGER.error("Failed to set browser resources for Perspective component descriptor {}.",
                    descriptor.id(),
                    e
            );
            throw new RuntimeException("Failed to set Perspective browser resources.", e);
        }
    }
}
