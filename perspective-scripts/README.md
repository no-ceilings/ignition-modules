# No Ceilings Clipboard

Ignition 8.3 Gateway module providing browser clipboard access to Perspective.

## Scripting API

```python
system.noceilings.perspective.copyToClipboard(value)
```

The Gateway scripting function targets the originating Perspective page through
`AbstractScriptingFunctions.operateOnPage(...)` and sends a small custom message
to the browser. The browser resource installs a handler on the Perspective
`ClientStore` connection and calls `navigator.clipboard.writeText(...)`.

The module has no Designer scope and no Perspective component.
