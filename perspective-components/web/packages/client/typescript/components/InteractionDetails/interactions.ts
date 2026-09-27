import * as React from 'react';

export interface InteractionEventOutput {
    timestamp: string;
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

export function createInteraction(
    event: React.MouseEvent,
    attributes: string[]
): InteractionEventOutput | {} {
    const target = event.target;

    if (!(target instanceof Element)) {
        return {};
    }

    const targetData: { [key: string]: string } = {};

    attributes.forEach((attribute) => {
        const value = target.getAttribute(attribute);

        if (value !== null) {
            targetData[attribute] = value;
        }
    });

    if (Object.keys(targetData).length === 0) {
        return {};
    }

    return {
        timestamp: new Date().toISOString(),
        target: targetData
    };
}