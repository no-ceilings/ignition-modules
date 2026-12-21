import {ComponentMeta, ComponentRegistry} from '@inductiveautomation/perspective-client';
import { Image, ImageMeta } from './components/Image';
import { InteractionDetails, InteractionDetailsMeta } from './components/InteractionDetails/InteractionDetails';
import { CopyToClipboard, CopyToClipboardMeta } from './components/CopyToClipboard/CopyToClipboard';
import { DraggableFlexRepeater, DraggableFlexRepeaterMeta } from './components/DraggableFlexRepeater/DraggableFlexRepeater';
import '../scss/main';
// export so the components are referencable, e.g. `RadComponents['Image']
export {Image, InteractionDetails, CopyToClipboard, DraggableFlexRepeater};

// as new components are implemented, import them, and add their meta to this array
const components: Array<ComponentMeta> = [
    new ImageMeta(),
    new InteractionDetailsMeta(),
    new CopyToClipboardMeta(),
    new DraggableFlexRepeaterMeta()
];

// iterate through our components, registering each one with the registry.  Don't forget to register on the Java side too!
components.forEach((c: ComponentMeta) => ComponentRegistry.register(c) );
