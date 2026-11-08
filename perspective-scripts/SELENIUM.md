# Selenium (local Chrome, no bundled browser)

The Gateway exposes native Selenium classes at `system.noceilings.selenium`. `selenium-chrome-driver:4.27.0` and its required transitive dependencies are packaged using `modlImplementation`.

Chrome and ChromeDriver ZIP resources are no longer required. Selenium Manager resolves ChromeDriver when no explicit driver path is supplied. It can also acquire Chrome for Testing in supported configurations, but automatic downloads require network access and a writable cache. For offline Gateways, preinstall both and pass explicit paths.

## Jython / Perspective

```python
selenium = system.noceilings.selenium
options = selenium.ChromeOptions()
driver = selenium.createChromeDriver(options)
try:
    driver.get("https://example.com")
    system.perspective.print(driver.getTitle())
finally:
    driver.quit()
```

Explicit paths, with positional arguments (Jython Java-method keyword arguments are not assumed):

```python
selenium = system.noceilings.selenium
options = selenium.ChromeOptions()
driver = selenium.createChromeDriver(options, "/usr/bin/google-chrome", "/opt/chromedriver")
try:
    driver.get("https://example.com")
finally:
    driver.quit()
```

Pass `None` for either path to let Selenium resolve that executable. Invalid explicit paths throw an error rather than silently falling back. The factory adds headless, shared-memory, and window-size arguments. It does not add `--no-sandbox` automatically.

## Docker

See `docker/Dockerfile`. It assumes an Ubuntu 24.04-derived Ignition image, installs Chrome and Linux libraries, and switches back to the `ignition` user. ChromeDriver is resolved by Selenium Manager, so the Gateway needs network access on first use unless its cache is pre-populated or a driver is installed and configured.

For a local test only, if Chrome runs as root and fails with a sandbox error, `options.addArguments("--no-sandbox")` may confirm the cause. Avoid disabling the sandbox in production. Browser automation should only be exposed to trusted Gateway scripts and approved destinations.

Build using `./gradlew clean build`. The source has not been compiled or runtime-tested in this environment.
