package io.noceilings.ignition.perspective.components.designer;

import com.inductiveautomation.ignition.common.BundleUtil;
import com.inductiveautomation.ignition.common.licensing.LicenseState;
import com.inductiveautomation.ignition.common.util.LoggerEx;
import com.inductiveautomation.ignition.designer.model.AbstractDesignerModuleHook;
import com.inductiveautomation.ignition.designer.model.DesignerContext;
import com.inductiveautomation.ignition.designer.navtree.icon.InteractiveSvgIcon;
import com.inductiveautomation.perspective.designer.DesignerComponentRegistry;
import com.inductiveautomation.perspective.designer.api.PerspectiveDesignerInterface;
import io.noceilings.ignition.perspective.components.common.DelegatingComponentDescriptor;
import io.noceilings.ignition.perspective.components.common.DesignerBrowserResources;
import io.noceilings.ignition.perspective.components.common.container.InteractionDetails;
import io.noceilings.ignition.perspective.components.common.input.CopyToClipboard;
import io.noceilings.ignition.perspective.components.common.display.DraggableFlexRepeater;

import javax.annotation.Nonnull;
import javax.swing.*;
import java.util.Optional;

/**
 * The 'hook' class for the designer scope of the module.  Registered in the ignitionModule configuration of the
 * root build.gradle file.
 */
public class DesignerHook extends AbstractDesignerModuleHook {
    private static final LoggerEx logger = LoggerEx.newBuilder().build("noceilings.components.designer");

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

        registry.registerComponent(DesignerBrowserResources.DESCRIPTOR);
        registry.registerComponent(new DelegatingComponentDescriptor(InteractionDetails.DESCRIPTOR) {
            @Nonnull
            @Override
            public Optional<Icon> getIcon() {
                return Optional.of(InteractiveSvgIcon.createIcon(DesignerHook.class, "/components/interactionDetails/interactionDetails.icon.svg" ));
            }
        });
        registry.registerComponent(new DelegatingComponentDescriptor(CopyToClipboard.DESCRIPTOR) {
            @Nonnull
            @Override
            public Optional<Icon> getIcon() {
                return Optional.of(InteractiveSvgIcon.createIcon(DesignerHook.class, "/components/copyToClipboard/copyToClipboard.icon.svg"));
            }
        });
        registry.registerComponent(new DelegatingComponentDescriptor(DraggableFlexRepeater.DESCRIPTOR) {
            @Nonnull
            @Override
            public Optional<Icon> getIcon() {
                return Optional.of(InteractiveSvgIcon.createIcon(DesignerHook.class, "/components/draggableFlexRepeater/draggableFlexRepeater.icon.svg"));
            }
        });
    }

    @Override
    public void shutdown() {
        removeComponents();
    }

    private void removeComponents() {
        registry.removeComponent(InteractionDetails.COMPONENT_ID);
        registry.removeComponent(CopyToClipboard.COMPONENT_ID);
        registry.removeComponent(DraggableFlexRepeater.COMPONENT_ID);
        registry.removeComponent(DesignerBrowserResources.COMPONENT_ID);
    }
}
