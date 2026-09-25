package io.noceilings.ignition.perspective.components;

import com.inductiveautomation.ignition.common.BundleUtil;
import com.inductiveautomation.ignition.common.licensing.LicenseState;
import com.inductiveautomation.ignition.common.util.LoggerEx;
import com.inductiveautomation.ignition.designer.model.AbstractDesignerModuleHook;
import com.inductiveautomation.ignition.designer.model.DesignerContext;
import com.inductiveautomation.ignition.designer.navtree.icon.InteractiveSvgIcon;
import com.inductiveautomation.perspective.designer.DesignerComponentRegistry;
import com.inductiveautomation.perspective.designer.api.PerspectiveDesignerInterface;
import io.noceilings.ignition.perspective.components.container.InteractionDetails;
import io.noceilings.ignition.perspective.components.display.Image;

import javax.annotation.Nonnull;
import javax.swing.*;
import java.util.Optional;

/**
 * The 'hook' class for the designer scope of the module.  Registered in the ignitionModule configuration of the
 * root build.gradle file.
 */
public class DesignerHook extends AbstractDesignerModuleHook {
    private static final LoggerEx logger = LoggerEx.newBuilder().build("NoCeilingsComponents");

    private DesignerContext context;
    private DesignerComponentRegistry registry;

    static {
        BundleUtil.get().addBundle("noceilingscomponents", DesignerHook.class.getClassLoader(), "noceilingscomponents");
    }

    public DesignerHook() {
        logger.info("Registering No Ceilings Components in Designer!");
    }

    @Override
    public void startup(DesignerContext context, LicenseState activationState) {
        this.context = context;
        init();
    }

    private void init() {
        logger.debug("Initializing registry entrants...");

        PerspectiveDesignerInterface pdi = PerspectiveDesignerInterface.get(context);

        registry = pdi.getDesignerComponentRegistry();

        // register components to get them on the palette
        registry.registerComponent(Image.DESCRIPTOR);
        registry.registerComponent(DesignerResources.DESCRIPTOR);
        registry.registerComponent(new DelegatingComponentDescriptor(InteractionDetails.DESCRIPTOR) {
            @Nonnull
            @Override
            public Optional<Icon> getIcon() {
                return Optional.of(InteractiveSvgIcon.createIcon(DesignerHook.class, "/img/components/InteractionDetails/interactionDetails.icon.svg"));
            }
        });
    }

    @Override
    public void shutdown() {
        removeComponents();
    }

    private void removeComponents() {
        registry.removeComponent(Image.COMPONENT_ID);
        registry.removeComponent(InteractionDetails.COMPONENT_ID);
        registry.removeComponent(DesignerResources.COMPONENT_ID);
    }
}
