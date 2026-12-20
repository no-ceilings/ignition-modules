import * as React from 'react';

import {
    Component,
    ComponentMeta,
    ComponentProps,
    IconRenderer,
    PComponent,
    PropertyTree,
    SizeObject,
    Style,
    StyleObject
} from '@inductiveautomation/perspective-client';

export const COMPONENT_TYPE = "noceilings.input.copyToClipboard";

type IconPosition = "left" | "right" | "top" | "bottom";

interface ClipboardIcon {
    path?: string;
    library?: string;
    name?: string;
    color?: string;
    style?: StyleObject;
}

const DEFAULT_ICON_PATH = "material/content_copy";

export function resolveIconPath(icon: ClipboardIcon): string {
    if (typeof icon.path === "string" && icon.path.trim()) {
        return icon.path;
    }

    if (icon.library && icon.name) {
        return `${icon.library}/${icon.name}`;
    }

    // Missing icon properties come from older instances. An explicit empty path hides the icon.
    return typeof icon.path === "string" ? "" : DEFAULT_ICON_PATH;
}

export interface CopyToClipboardProps {
    text: string;
    label: string;
    enabled: boolean;
    icon: ClipboardIcon;
    iconSize: number;
    iconPosition: IconPosition;
    buttonStyle: Style;
}

export class CopyToClipboard extends Component<ComponentProps<CopyToClipboardProps>, any> {
    private copying = false;

    private copy = async (): Promise<void> => {
        const { text, enabled } = this.props.props;
        if (!enabled || this.copying) {
            return;
        }

        // Invoke the Clipboard API directly from the user gesture.
        if (!window.isSecureContext || !navigator.clipboard ||
                typeof navigator.clipboard.writeText !== "function") {
            this.props.componentEvents.fireComponentEvent("onCopyError", {
                reason: "unavailable",
                message: "Clipboard access requires a supported browser and secure context."
            });
            return;
        }

        this.copying = true;
        try {
            await navigator.clipboard.writeText(text);
        } catch (error) {
            this.props.componentEvents.fireComponentEvent("onCopyError", {
                reason: "writeFailed",
                message: "The browser did not allow the clipboard write."
            });
            return;
        } finally {
            this.copying = false;
        }

        // Do not include potentially sensitive copied text in gateway events.
        this.props.componentEvents.fireComponentEvent("onCopy", {});
    };

    render() {
        const { label, enabled, icon, iconSize, iconPosition, buttonStyle } = this.props.props;
        const iconPath = resolveIconPath(icon);
        const buttonProps = buttonStyle.toStyleProps();

        return (
            <div {...this.props.emit({ classes: ["nc-copy-to-clipboard", `nc-copy-to-clipboard--${iconPosition}`] })}>
                <button
                    {...buttonProps}
                    type="button"
                    disabled={!enabled}
                    aria-label={label || "Copy to clipboard"}
                    onClick={this.copy}
                >
                    {iconPath && iconSize > 0 && (
                        <span
                            className="nc-copy-to-clipboard__icon"
                            aria-hidden="true"
                            style={{ width: iconSize, height: iconSize }}
                        >
                            <IconRenderer
                                path={iconPath}
                                color={icon.color || "currentColor"}
                                style={icon.style}
                            />
                        </span>
                    )}
                    {label && <span className="nc-copy-to-clipboard__label">{label}</span>}
                </button>
            </div>
        );
    }
}

export class CopyToClipboardMeta implements ComponentMeta {
    getComponentType(): string {
        return COMPONENT_TYPE;
    }

    getViewComponent(): PComponent {
        return CopyToClipboard;
    }

    getDefaultSize(): SizeObject {
        return { width: 120, height: 36 };
    }

    getPropsReducer(tree: PropertyTree): CopyToClipboardProps {
        const icon = (tree.readObject("icon") || {}) as ClipboardIcon;
        const iconSize = tree.readNumber("iconSize", 16);
        const position = tree.readString("iconPosition", "left");

        return {
            text: tree.readString("text", ""),
            label: tree.readString("label", "Copy"),
            enabled: tree.readBoolean("enabled", true),
            icon,
            iconSize: typeof iconSize === "number" && Number.isFinite(iconSize) ? Math.max(0, iconSize) : 16,
            iconPosition: position === "right" || position === "top" || position === "bottom" ? position : "left",
            buttonStyle: tree.readStyle("buttonStyle")
        };
    }
}
