package io.noceilings.ignition.perspective.components.gateway;

import com.inductiveautomation.ignition.common.licensing.LicenseState;
import com.inductiveautomation.ignition.common.util.LoggerEx;
import com.inductiveautomation.ignition.gateway.model.AbstractGatewayModuleHook;
import com.inductiveautomation.ignition.gateway.model.GatewayContext;
import com.inductiveautomation.perspective.common.api.ComponentRegistry;
import com.inductiveautomation.perspective.gateway.api.ComponentModelDelegateRegistry;
import com.inductiveautomation.perspective.gateway.api.PerspectiveContext;
import io.noceilings.ignition.perspective.components.common.Config;
import io.noceilings.ignition.perspective.components.common.DesignerBrowserResources;
import io.noceilings.ignition.perspective.components.common.container.InteractionDetails;
import io.noceilings.ignition.perspective.components.common.input.CopyToClipboard;
import io.noceilings.ignition.perspective.components.common.display.DraggableFlexRepeater;
import java.util.Optional;

public class GatewayHook extends AbstractGatewayModuleHook {

    private static final LoggerEx log = LoggerEx.newBuilder().build("noceilings.components.gateway");

    private GatewayContext gatewayContext;
    private PerspectiveContext perspectiveContext;
    private ComponentRegistry componentRegistry;
    private ComponentModelDelegateRegistry modelDelegateRegistry;

    @Override
    public void setup(GatewayContext context) {
        this.gatewayContext = context;
        log.info("Setting up NoCeilings Components module.");
    }

    @Override
    public void startup(LicenseState activationState) {
        log.info("Starting up GatewayHook!");

        this.perspectiveContext = PerspectiveContext.get(this.gatewayContext);
        this.componentRegistry = this.perspectiveContext.getComponentRegistry();
        this.modelDelegateRegistry = this.perspectiveContext.getComponentModelDelegateRegistry();

        if (this.componentRegistry != null) {
            log.info("Registering No Ceilings components.");
            this.componentRegistry.registerComponent(InteractionDetails.DESCRIPTOR);
            this.componentRegistry.registerComponent(CopyToClipboard.DESCRIPTOR);
            this.componentRegistry.registerComponent(DraggableFlexRepeater.DESCRIPTOR);
            this.componentRegistry.registerComponent(DesignerBrowserResources.DESCRIPTOR);
        } else {
            log.error("Reference to component registry not found, No Ceilings Components will fail to function!");
        }
    }

    @Override
    public void shutdown() {
        log.info("Shutting down NoCeilingsComponents module and removing registered components.");
        if (this.componentRegistry != null) {
            this.componentRegistry.removeComponent(InteractionDetails.COMPONENT_ID);
            this.componentRegistry.removeComponent(CopyToClipboard.COMPONENT_ID);
            this.componentRegistry.removeComponent(DraggableFlexRepeater.COMPONENT_ID);
            this.componentRegistry.removeComponent(DesignerBrowserResources.COMPONENT_ID);
        } else {
            log.warn("Component registry was null, could not unregister NoCeilings Components.");
        }
    }

    @Override
    public Optional<String> getMountedResourceFolder() {
        return Optional.of("mounted");
    }
    // Lets us use the route http://<gateway>/res/no-ceilings-components/*
    @Override
    public Optional<String> getMountPathAlias() {
        return Optional.of(Config.URL_ALIAS);
    }

    @Override
    public boolean isFreeModule() {
        return true;
    }
}
