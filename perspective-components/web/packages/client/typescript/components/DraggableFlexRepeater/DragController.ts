import type * as React from "react";

/** A single-pointer drag whose preview exists only in the DOM. */
interface DragItem {
    slot: number;
    element: HTMLElement;
    rect: DOMRect;
    order: string;
}

interface DragSession {
    items: DragItem[];
    active: DragItem;
    pointer: number;
    handle: HTMLElement;
    start: number;
    rootStart: number;
    scrollStart: number;
    horizontal: boolean;
    sign: number;
    threshold: number;
    duration: number;
    from: number;
    to: number;
    interaction: string;
    dragging: boolean;
    animations: Map<HTMLElement, Animation>;
    commit: (slots: number[], from: number, to: number, interaction: string) => void;
}

export class DragController {
    private session?: DragSession;
    private suppressClickUntil = 0;

    get slots(): number[] | undefined {
        return this.session?.items.map(item => item.slot);
    }

    resetClick() {
        this.suppressClickUntil = 0;
    }

    consumeClick(): boolean {
        const suppress = Date.now() < this.suppressClickUntil;
        this.suppressClickUntil = 0;
        return suppress;
    }

    constructor(private root: HTMLElement) {}

    start(
        event: React.PointerEvent<HTMLElement>, slot: number, direction: string,
        threshold: number, duration: number, commit: DragSession["commit"]
    ) {
        if (this.session || event.button !== 0 || event.isPrimary === false) return;
        this.resetClick();
        const items = Array.from(this.root.children).map(element => ({
            element: element as HTMLElement,
            slot: Number((element as HTMLElement).dataset.slot),
            rect: element.getBoundingClientRect(),
            order: (element as HTMLElement).style.order
        }));
        const from = items.findIndex(item => item.slot === slot);
        if (from < 0 || items.length < 2 || items.some(item => !Number.isFinite(item.slot) || !item.rect.width || !item.rect.height)) return;
        const horizontal = direction.startsWith("row");
        const handle = event.currentTarget;
        const rootRect = this.root.getBoundingClientRect();
        const rtl = horizontal && getComputedStyle(this.root).direction === "rtl";
        this.session = {
            items, active: items[from], pointer: event.pointerId, handle,
            start: horizontal ? event.clientX : event.clientY,
            rootStart: horizontal ? rootRect.left : rootRect.top,
            scrollStart: horizontal ? this.root.scrollLeft : this.root.scrollTop,
            horizontal, sign: direction.endsWith("reverse") !== rtl ? -1 : 1,
            threshold, duration, from, to: from, dragging: false, animations: new Map(),
            interaction: ["mouse", "touch", "pen"].includes(event.pointerType) ? event.pointerType : "mouse",
            commit
        };
        event.stopPropagation();
        window.addEventListener("pointermove", this.move, { passive: false });
        window.addEventListener("pointerup", this.end);
        window.addEventListener("pointercancel", this.pointerCancel);
        window.addEventListener("blur", this.cancel);
        handle.addEventListener("lostpointercapture", this.pointerCancel);
        try { handle.setPointerCapture(event.pointerId); } catch (_) { /* Window listeners provide a fallback. */ }
    }

    private center(rect: DOMRect, horizontal: boolean) {
        return horizontal ? rect.left + rect.width / 2 : rect.top + rect.height / 2;
    }

    private move = (event: PointerEvent) => {
        const drag = this.session;
        if (!drag || event.pointerId !== drag.pointer) return;
        const { horizontal, active, items, from, sign } = drag;
        const delta = (horizontal ? event.clientX : event.clientY) - drag.start;
        if (!drag.dragging && Math.abs(delta) < drag.threshold) return;
        drag.dragging = true;
        event.preventDefault();
        active.element.classList.add("nc-draggable-flex-repeater__item--dragging");
        this.root.classList.add("nc-draggable-flex-repeater--dragging");

        const rootRect = this.root.getBoundingClientRect();
        const scroll = horizontal ? this.root.scrollLeft : this.root.scrollTop;
        const offset = (horizontal ? rootRect.left : rootRect.top) - drag.rootStart - (scroll - drag.scrollStart);
        const desiredCenter = this.center(active.rect, horizontal) + delta;
        const to = items.filter((item, index) => index !== from &&
            sign * (desiredCenter - this.center(item.rect, horizontal) - offset) > 0).length;

        if (to !== drag.to) {
            // Measure the current animated positions, then let flexbox lay out
            // the proposed order. Animate the difference on each peer.
            const before = items.map(item => item.element.getBoundingClientRect());
            drag.animations.forEach(animation => animation.cancel());
            drag.animations.clear();
            const order = items.slice();
            order.splice(from, 1);
            order.splice(to, 0, active);
            order.forEach((item, index) => item.element.style.order = String(index));
            active.element.style.transform = "";
            items.forEach((item, index) => {
                if (item === active) return;
                const after = item.element.getBoundingClientRect();
                const dx = before[index].left - after.left;
                const dy = before[index].top - after.top;
                if (drag.duration && (dx || dy) && typeof item.element.animate === "function") {
                    drag.animations.set(item.element, item.element.animate(
                        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
                        { duration: drag.duration, easing: "ease-out" }
                    ));
                }
            });
            drag.to = to;
        }
        active.element.style.transform = "";
        const current = this.center(active.element.getBoundingClientRect(), horizontal);
        const shift = desiredCenter - current;
        active.element.style.transform = horizontal ? `translateX(${shift}px)` : `translateY(${shift}px)`;
    };

    private end = (event: PointerEvent) => {
        const drag = this.session;
        if (!drag || event.pointerId !== drag.pointer) return;
        if (drag.dragging) this.move(event);
        const { from, to, interaction, commit, items, dragging } = drag;
        this.cancel();
        if (dragging && from !== to) commit(items.map(item => item.slot), from, to, interaction);
    };

    private pointerCancel = (event: Event) => {
        if ((event as PointerEvent).pointerId === this.session?.pointer) this.cancel();
    };

    cancel = () => {
        const drag = this.session;
        if (!drag) return;
        this.session = undefined;
        if (drag.dragging) this.suppressClickUntil = Date.now() + 350;
        window.removeEventListener("pointermove", this.move);
        window.removeEventListener("pointerup", this.end);
        window.removeEventListener("pointercancel", this.pointerCancel);
        window.removeEventListener("blur", this.cancel);
        drag.handle.removeEventListener("lostpointercapture", this.pointerCancel);
        try {
            if (drag.handle.hasPointerCapture(drag.pointer)) drag.handle.releasePointerCapture(drag.pointer);
        } catch (_) { /* The pointer may already have been released. */ }
        drag.animations.forEach(animation => animation.cancel());
        drag.items.forEach(item => item.element.style.order = item.order);
        drag.active.element.style.transform = "";
        drag.active.element.classList.remove("nc-draggable-flex-repeater__item--dragging");
        this.root.classList.remove("nc-draggable-flex-repeater--dragging");
    };
}
