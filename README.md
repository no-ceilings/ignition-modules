# No Ceilings Ignition Modules

This repository contains two independently built modules for Ignition Perspective. Both declare Ignition 8.3.0 as their minimum version and depend on the Perspective module.

| Module | What it provides |
| --- | --- |
| [Perspective Components](./perspective-components/README.md) | Components for mouse interaction details, browser copy to clipboard, and draggable repeated views. Draggable Flex Repeater (`noceilings.display.draggableFlexRepeater`) supports mouse and touch reordering while preserving embedded-view state. |
| [Perspective Scripts](./perspective-scripts/README.md) | Gateway scripting for a Perspective page's browser clipboard and Gateway-side Selenium browser automation. |

## Scripting APIs

After installing Perspective Scripts, Gateway scripts can use:

```python
system.noceilings.perspective.copyToClipboard("Hello world")

selenium = system.noceilings.selenium
driver = selenium.createChromeDriver()
try:
    driver.get("https://example.com")
finally:
    driver.quit()
```

`copyToClipboard` needs a live Perspective page. It returns the browser's success result when a response arrives; a timeout or Gateway failure raises an exception. Selenium runs Chrome on the Gateway and requires a compatible browser and driver setup. See the linked module documentation for configuration and limitations.

## Build

Each module has its own Gradle wrapper and build. Run the appropriate command from the repository root:

```powershell
cd perspective-components
.\gradlew.bat build

cd ..\perspective-scripts
.\gradlew.bat build
```

On macOS or Linux, use `./gradlew build` from each module directory. The builds use Java, Gradle, and a Node/Yarn frontend toolchain; dependencies must be available from the configured repositories. Install each resulting `.modl` on a compatible Ignition Gateway. The component module also includes a Designer hook; the scripts module runs in Gateway scope.
