package io.noceilings.perspective.scripts.gateway.scripting;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeDriverService;
import org.openqa.selenium.chrome.ChromeOptions;

/** Gateway-only Selenium scripting module. Callers must quit() returned drivers. */
public final class SeleniumFunctions {
    public static final Class<?> ChromeOptions = org.openqa.selenium.chrome.ChromeOptions.class;
    public static final Class<?> By = org.openqa.selenium.By.class;
    public static final Class<?> Keys = org.openqa.selenium.Keys.class;

    public ChromeDriver createChromeDriver() {
        return createChromeDriver(new ChromeOptions(), null, null);
    }

    public ChromeDriver createChromeDriver(ChromeOptions options) {
        return createChromeDriver(options, null, null);
    }

    public ChromeDriver createChromeDriver(String browserPath, String driverPath) {
        return createChromeDriver(new ChromeOptions(), browserPath, driverPath);
    }

    /**
     * A null or blank path delegates that executable's resolution to Selenium.
     * If driverPath is omitted, Selenium Manager may download a compatible driver.
     * If browserPath is omitted, Selenium may use an installed or managed Chrome.
     */
    public ChromeDriver createChromeDriver(ChromeOptions options, String browserPath, String driverPath) {
        ChromeOptions effective = options == null ? new ChromeOptions() : options;
        effective.addArguments("--headless=new", "--disable-dev-shm-usage", "--window-size=1440,900");
        if (hasValue(browserPath)) {
            effective.setBinary(checkedExecutable(browserPath, "Chrome").getAbsolutePath());
        }
        if (hasValue(driverPath)) {
            File driver = checkedExecutable(driverPath, "ChromeDriver");
            ChromeDriverService service = new ChromeDriverService.Builder()
                .usingDriverExecutable(driver)
                .usingAnyFreePort()
                .withLogOutput(System.err)
                .build();
            return new ChromeDriver(service, effective);
        }
        // No explicit driver executable: Selenium resolves it, invoking Selenium Manager if needed.
        return new ChromeDriver(effective);
    }

    private static boolean hasValue(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private static File checkedExecutable(String value, String label) {
        Path path = Paths.get(value.trim()).toAbsolutePath().normalize();
        if (!Files.isRegularFile(path) || !Files.isExecutable(path)) {
            throw new IllegalArgumentException(label + " executable not found or not executable: " + path);
        }
        return path.toFile();
    }
}
