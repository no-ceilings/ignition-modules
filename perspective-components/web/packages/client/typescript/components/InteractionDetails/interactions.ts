import * as React from 'react';

export type InteractionValue = string | number | boolean | string[];

export interface TargetElementRule {
    attribute: string;
    value: string;
    attributes: string[];
}

export interface InteractionEventOutput {
    timestamp: string;
    value?: InteractionValue;
    target: {
        [key: string]: string;
    };
}

export type InteractionEventName =
    | "onClick"
    | "onDoubleClick"
    | "onMouseDown"
    | "onMouseEnter"
    | "onMouseLeave"
    | "onMouseMove"
    | "onMouseOver"
    | "onMouseOut"
    | "onMouseUp";

export function getElementValue(element: Element): InteractionValue | undefined {
    if (element instanceof HTMLInputElement) {
        if (element.type === "checkbox" || element.type === "radio") {
            return element.checked;
        }
        if (element.type === "number" || element.type === "range") {
            const number = element.valueAsNumber;
            return Number.isFinite(number) ? number : undefined;
        }
        return element.value;
    }
    if (element instanceof HTMLTextAreaElement) {
        return element.value;
    }
    if (element instanceof HTMLSelectElement) {
        return element.multiple
            ? Array.from(element.selectedOptions).map(option => option.value)
            : element.value;
    }
    return element.textContent?.trim() || undefined;
}

export function createInteraction(
    event: React.MouseEvent,
    attributes: string[],
    mode: "attribute" | "element" = "attribute",
    rules: TargetElementRule[] = [],
    boundary?: Element
): InteractionEventOutput | Record<string, never> {
    const clicked = event.target;
    if (!(clicked instanceof Element)) {
        return {};
    }

    let matched: Element = clicked;
    let requested = attributes;
    const targetData: Record<string, string> = {};

    if (mode === "element") {
        const limit = boundary || (event.currentTarget instanceof Element ? event.currentTarget : undefined);
        let selected: TargetElementRule | undefined;
        for (const rule of rules || []) {
            if (!rule || !rule.attribute) continue;
            // Find the nearest ancestor with this attribute, then verify its value.
            // Search within this InteractionDetails container only.
            let cursor: Element | null = clicked;
            while (cursor) {
                if (cursor.getAttribute(rule.attribute) === rule.value) {
                    matched = cursor;
                    selected = rule;
                    break;
                }
                if (cursor === limit) break;
                cursor = cursor.parentElement;
            }
            if (selected) break;
        }
        if (!selected) return {};
        requested = selected.attributes || [];
        // Preserve the identifying attribute even if not explicitly requested.
        targetData[selected.attribute] = selected.value;
    }

    for (const attribute of requested || []) {
        const value = matched.getAttribute(attribute);
        if (value !== null) targetData[attribute] = value;
    }
    if (Object.keys(targetData).length === 0) return {};

    const value = getElementValue(clicked);
    return {
        timestamp: new Date().toISOString(),
        target: targetData,
        ...(value !== undefined ? { value } : {})
    };
}
