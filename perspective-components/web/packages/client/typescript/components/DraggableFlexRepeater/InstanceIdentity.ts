import type { PlainObject } from '@inductiveautomation/perspective-client';

type Key = string | number | undefined;

export interface Slot {
    id: number;
    key: Key;
    signature?: string;
}

export interface IdentityState {
    slots: Slot[];
    nextId: number;
}

function keyOf(row: PlainObject, property: string): Key {
    const key = row?.[property];
    if (typeof key === "string" && key.length) return key;
    if (typeof key === "number" && Number.isFinite(key)) return key;
    return undefined;
}

/**
 * Slot numbers are local to one repeater and never recycled. A removed view's
 * outstanding callbacks must never be able to address its replacement.
 */
export function reconcile(previous: IdentityState, rows: PlainObject[], property: string): IdentityState {
    const keys = rows.map(row => keyOf(row, property));
    const counts = new Map<Key, number>();
    for (const key of keys) counts.set(key, (counts.get(key) || 0) + 1);

    const byKey = new Map<Key, Slot>();
    const byValue = new Map<string, Slot[]>();
    for (const slot of previous.slots) {
        if (slot.signature === undefined) {
            byKey.set(slot.key, slot);
        } else {
            const matches = byValue.get(slot.signature) || [];
            matches.push(slot);
            byValue.set(slot.signature, matches);
        }
    }

    // Match unchanged fallback rows before allowing in-place parameter edits.
    // Unique keys never require serializing the row or comparing its inputs.
    const used = new Set<Slot>();
    const signatures = rows.map((row, index) => {
        const key = keys[index];
        return key === undefined || counts.get(key)! > 1 ? JSON.stringify(row) : undefined;
    });
    const matches = signatures.map((signature, index) => {
        const slot = signature === undefined ? byKey.get(keys[index]) : byValue.get(signature)?.shift();
        if (slot) used.add(slot);
        return slot;
    });

    let nextId = previous.nextId;
    const slots = keys.map((key, index) => {
        const signature = signatures[index];
        const old = previous.slots[index];
        if (matches[index]) return matches[index]!;
        if (signature !== undefined && old && old.signature !== undefined && old.key === key && !used.has(old)) {
            return { id: old.id, key, signature };
        }
        return { id: nextId++, key, signature };
    });
    return { slots, nextId };
}
