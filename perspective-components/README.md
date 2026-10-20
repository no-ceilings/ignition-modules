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
