# InteractionDetails

**InteractionDetails** is a custom Ignition Perspective Flex-style container that captures interaction metadata from its children. Configure which DOM targets qualify, receive mouse component events, and optionally persist the latest matching interaction by event type.

**Component type:** `noceilings.container.interactionDetails`  
**Module:** No Ceilings Components (`io.noceilings.ignition.perspective.components`)  
**Ignition requirement declared by build:** 8.3.0

## Features

- Behaves like a Flex container with normal Perspective children.
- Observes mouse events through React event propagation, without overlays or per-child listeners.
- Two matching strategies selected by `targetMode`: `attribute` (direct target) and `element` (identity rules with bounded ancestor matching).
- Automatically includes the clicked element's live value or text when available.
- Conditionally shows `targetAttributes` or `targetElements` in the Designer using `visibleWhen`.
- Emits nine Perspective component events and optionally writes the latest nonempty payload per event to `interactions`.

## Quick start

1. Build and install the module on a compatible Ignition gateway, then open a Perspective view in the Designer.
2. Add **InteractionDetails** from the component palette and place ordinary Perspective components inside it.
3. Set `targetMode` to `attribute` and configure `targetAttributes`, or set it to `element` and configure `targetElements`.
4. Add a script to a supported component event, or enable an event under `enabledEvents` to persist its latest nonempty interaction in `interactions`.

### Attribute matching

`targetMode: "attribute"` (default)

```json
["data-id", "data-action"]
```

An interaction originating on `<button data-id="123" data-action="start">Start</button>` yields a payload similar to:

```json
{
  "timestamp": "2026-10-20T06:00:00.000Z",
  "target": { "data-id": "123", "data-action": "start" },
  "value": "Start"
}
```

At least one configured attribute must be present on the actual event target. This mode does not search ancestors.

### Element matching

`targetMode: "element"`

```json
[
  {
    "attribute": "data-id",
    "value": "123",
    "attributes": ["data-name", "data-status"]
  },
  {
    "attribute": "data-role",
    "value": "temperature",
    "attributes": ["data-unit"]
  }
]
```

Rules run in order; the first matching rule wins. Matching searches from the clicked element upward, stopping at the InteractionDetails root. The identifying attribute is always included in `target`; the remaining requested attributes come from the matched element. `value` comes from the original clicked element, so clicking a nested `<span>` can capture the span's text while extracting attributes from its parent button.

## Properties

| Property | Description |
| --- | --- |
| `targetMode` | `attribute` (default) or `element` |
| `targetAttributes` | Attributes collected in attribute mode; visible only in that mode |
| `targetElements` | Ordered identity-matching rules; visible only in element mode |
| `enabledEvents` | Per-event boolean flags controlling persistence; defaults false |
| `interactions` | Latest persisted nonempty payload for each enabled event |
| `direction`, `wrap`, `justify`, `alignItems`, `alignContent` | Flex container layout properties |

## Supported events

`onClick`, `onDoubleClick`, `onMouseDown`, `onMouseEnter`, `onMouseLeave`, `onMouseMove`, `onMouseOver`, `onMouseOut`, `onMouseUp`.

**Important:** Component events fire even when extraction returns `{}`. Only nonempty results are persisted, and only when that event's `enabledEvents` flag is true.

## Payload and value semantics

Successful matches return an ISO timestamp, a `target` object of captured attributes, and an optional `value`. There is no `includeValue` setting. Input values are read from live DOM properties; checkbox/radio values are booleans; numeric/range inputs return finite numbers; multiple selects return arrays of strings; other elements return trimmed `textContent` when nonempty. Unmatched interactions return `{}`.

## Build

The project includes a Gradle wrapper. From the module root:

```bash
# macOS / Linux
./gradlew build

# Windows
gradlew.bat build
```

The build uses Gradle, Java, and a TypeScript/Yarn frontend toolchain. See `web/README.md` and the Gradle files for tooling details. The declared minimum Ignition version is 8.3.0. Ensure dependencies and SDK repositories are available in your environment; this documentation delivery did **not** execute a Gradle build or Ignition integration test.

## Project structure

```text
module/
├── common/src/main/resources/
│   ├── interactionDetails.props.json
│   ├── interactionDetails.events.json
│   ├── interactionDetails.childPositionDefaults.json
│   └── interactionDetails.variants.json
├── common/src/main/java/.../container/InteractionDetails.java
├── web/packages/client/typescript/components/InteractionDetails/
│   ├── InteractionDetails.tsx
│   └── interactions.ts
├── designer/
├── gateway/
└── build.gradle.kts
```

## Documentation

See [InteractionDetails Wiki](InteractionDetails-Wiki.md) for configuration details, examples, matching rules, event lifecycle, architectural decisions, and known limitations.

## Known limitations

- Value capture occurs during mouse interactions, not on every input change.
- Text from a clicked container may concatenate its descendants' text.
- Attribute mode does not search ancestors; element mode does.
- Browser behavior and conditional property visibility should be validated in the target Ignition Designer/runtime.

## Copy to Clipboard

**Component type:** `noceilings.input.copyToClipboard`  
**Palette category:** Inputs (`input`)

A browser-side button that copies its configured text when activated by the user. It uses Perspective's standard component styling on its outer element and a separate style object for the inner button. Its default appearance uses the active Perspective theme's neutral colors.

| Property | Default | Description |
| --- | --- | --- |
| `text` | empty string | Value to copy. An empty value writes an empty string. Bind this to a property or expression as needed. |
| `label` | Copy | Visible button text. |
| `enabled` | true | Enables the copy action. |
| `icon` | `material/content_copy` | Native Perspective icon schema, including the icon picker, color picker and icon style. Supports a path or library/name. |
| `iconSize` | 16 | Width and height of the icon in pixels. Zero hides the icon. |
| `iconPosition` | left | Icon placement: left, right, top or bottom. |
| `style` | empty | Standard Perspective style for the outer component. |
| `buttonStyle` | empty | Style, including style classes, for the button itself. |

Clear the icon path or set the icon size to zero to hide the icon.

The button uses Perspective's `IconRenderer` for runtime icons and references `urn:ignition-schema:schemas/icon-schema.json` for Designer editing. The default icon color inherits the button text color when blank. The native schema and default Material icon were verified in the supplied Perspective 3.3.11 JARs (Ignition 8.3.6); compatibility with the project's 8.3.4 SDK still requires a build and runtime test.

Palette SVGs for both custom components now omit opacity attributes to avoid the reported Designer graphics warning. See [the Inductive Automation forum workaround](https://forum.inductiveautomation.com/t/designer-error-graphics2d-from-bufferedimage-lacks-buffered-image-hint/90710).

Component events:

- `onCopy`: fired only after the Clipboard API resolves successfully. Payload: empty object.
- `onCopyError`: fired when access is unavailable or the write is rejected. Payload: `reason` (unavailable or writeFailed) and `message` (a short explanation).

Clipboard access normally requires HTTPS or a trustworthy local origin (localhost), browser support, a user gesture, and appropriate browser permissions. No insecure fallback is attempted. No copied text is sent back in the component events. Use the events to implement project-specific feedback.

Build from source with `./gradlew clean build` (Linux/macOS, use `bash gradlew clean build` if the wrapper is not executable) or `gradlew.bat clean build` (Windows). The generated client and Designer dist directories are excluded from this source delivery so stale bundles are not mistaken for the updated component. The full build and live Designer/session tests were not completed because the build environment could not download Gradle.

Implementation references: user-provided Interaction Details source, [SDK forum styling example](https://forum.inductiveautomation.com/t/questions-on-ignition-sdk-examples-perspective-component/68399) (posts 19–20), and [Ignition 8.3 built-in themes](https://docs.inductiveautomation.com/docs/8.3/ignition-modules/perspective/styles/perspective-built-in-themes).

## Draggable Flex Repeater

The **Embedding** palette includes Draggable Flex Repeater (`noceilings.display.draggableFlexRepeater`) with Row and Column presets. The component renders embedded views and supports mouse and touch reordering in horizontal and vertical single-line layouts.

Set `props.path` to a project view and `props.instances` to an array of parameter objects. For example, use `drag.keyProperty = "asset"` for the following data.

```json
[
    { "asset": "P101", "label": "Feed", "instancePosition": { "grow": 2 } },
    { "asset": "P102", "label": "Return", "instanceStyle": { "classes": "Equipment/Return" } }
]
```

Use a unique, stable string or number for each key. The default key property is `instanceId`. Both the configured key and `instanceId` remain available to the embedded view. Only `instanceStyle` and `instancePosition` are layout metadata. A supplied `index` overrides the current zero-based array index. Disable default view width for flexible row sizing or default view height for flexible column sizing.

A keyed item keeps its mount path when the array order changes. A changed key or view path creates a new view. Missing or duplicate keys use best-effort matching by value and then position. Identical rows cannot reliably carry distinct local state through an external refresh. Embedded outputs write to individual fields at the current array position. One-way bindings can replace those writes.

### Reordering

Drag a dedicated handle to move an instance. The handle consumes space alongside the embedded view. Its position, icon and style are configurable using the native Perspective icon and style editors.

| Property | Default | Behavior |
|---|---|---|
| `drag.enabled` | `true` | Enables single-axis drag reordering. |
| `drag.keyProperty` | `instanceId` | Identifies the logical instance. |
| `drag.handle.enabled` | `true` | Enables the dedicated handle. Disabling it permits dragging non-interactive areas of a view. Whole-item dragging can interfere with touch scrolling. |
| `drag.handle.position` | `left` | Left, right, top or bottom. |
| `drag.handle.icon` | `material/drag_indicator` | Native icon configuration, including color and style. |
| `drag.handle.style` | `{}` | Native style configuration for the handle. |
| `drag.threshold` | `6` | Minimum movement in pixels. |
| `drag.animationDuration` | `200` | Peer animation duration in milliseconds. |
| `drag.updateInstances` | `true` | Writes the latest instance array in the new order on drop. |

The `onReorder` event fires once for a successful move and contains `fromIndex`, `toIndex`, `instances`, and `interaction`. With `drag.updateInstances = false`, the event proposes the new order and the application applies it through its authoritative data source. Cancellation and unchanged positions generate no event. Use unique keys when the source can update independently.

Wrapped layouts still render with native flex positioning. Reordering is available for `nowrap` layouts, including reversed directions. Lists with a zero-size or hidden instance cannot start a drag. Designer editing displays the handles without activating them. Preview and session modes support reordering. Keyboard sorting and automatic scrolling are deferred.

### Checking view identity

Run `web/packages/client/test/draggable-flex-repeater.js` in an isolated browser document after loading Perspective's React, ReactDOM, PerspectiveClient and the module's compiled client bundle. The test uses a simulated page service and embedded view store. It throws on failure. Run `web/packages/client/test/draggable-flex-repeater-drag.js` in a real browser document with the same scripts and the compiled component CSS to exercise drag previews, output changes during dragging, mouse and touch pointer events, animations, controlled ordering, cancellation and mounted identity.

For a live check, create an embedded view with a label bound to the key, a locally editable field, and an output parameter. Enter a distinct local value in each card, reverse the array from a session script, and check that the values follow their keys. Change an output and verify that only the new array position updates. Repeat with column layout, then remove and restore an item to check that only the restored view starts again.
