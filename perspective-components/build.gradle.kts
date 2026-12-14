import java.time.LocalDateTime
import java.time.format.DateTimeFormatter
import java.util.concurrent.TimeUnit

plugins {
    base
    // the ignition module plugin: https://github.com/inductiveautomation/ignition-module-tools
    id("io.ia.sdk.modl") version("0.1.1")
    id("org.barfuin.gradle.taskinfo") version "2.1.0"
}

allprojects {
    version = "0.0.1"
    group = "io.noceilings"
}

val buildDate = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHH"))

ignitionModule {
    // name of the .modl file to build
    fileName.set("NoCeilingsComponents-${project.version}")

    // module xml configuration
    name.set("No Ceilings Components")
    id.set("io.noceilings.ignition.perspective.components")
    moduleVersion.set("${project.version}.${buildDate}")
    moduleDescription.set("A module that adds No Ceilings Components to the Perspective module.")
    requiredIgnitionVersion.set("8.3.0")
    license.set("license.html")

    // If we depend on other module being loaded/available, then we specify IDs of the module we depend on,
    // and specify the Ignition Scope that applies. "G" for gateway, "D" for designer, "C" for VISION client
    // (this module does not run in the scope of a Vision client, so we don't need a "C" entry here)
    moduleDependencies.put("com.inductiveautomation.perspective", "DG")

    // map of 'Gradle Project Path' to Ignition Scope in which the project is relevant.  This is is combined with
    // the dependency declarations within the subproject's build.gradle.kts in order to determine which
    // dependencies need to be bundled with the module and added to the module.xml.
    projectScopes.putAll(
        mapOf(
            ":gateway" to "G",
            ":web" to "G",
            ":designer" to "D",
            ":common" to "GD"
        )
    )

    // 'hook classes' are the things that Ignition loads and runs when your module is installed.  This map tells
    // Ignition which classes should be loaded in a given scope.
    hooks.putAll(
        mapOf(
            "io.noceilings.ignition.perspective.components.gateway.GatewayHook" to "G",
            "io.noceilings.ignition.perspective.components.designer.DesignerHook" to "D"
        )
    )
    skipModlSigning.set(true)
}


val deepClean by tasks.registering {
    dependsOn(allprojects.map { "${it.path}:clean" })
    description = "Executes clean tasks and remove node plugin caches."
    doLast {
        delete(file(".gradle"))
    }
}
