package io.noceilings.ignition.perspective.components.common;

import com.inductiveautomation.ignition.common.gson.JsonElement;
import com.inductiveautomation.ignition.common.gson.JsonObject;
import com.inductiveautomation.ignition.common.gson.JsonParser;
import com.inductiveautomation.ignition.common.jsonschema.JsonSchema;
import com.inductiveautomation.perspective.common.api.ComponentEventDescriptor;

import java.io.InputStream;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

public class ResourceUtils {
    public static JsonObject getJson(InputStream stream) {
        return JsonParser.parseReader(new InputStreamReader(stream)).getAsJsonObject();
    }

    public static List<ComponentEventDescriptor> loadEvents(InputStream stream) {
        JsonObject eventsJson = ResourceUtils.getJson(stream);

        List<ComponentEventDescriptor> events = new ArrayList<>();

        for (JsonElement element : eventsJson.getAsJsonArray("events")) {
            JsonObject event = element.getAsJsonObject();

            events.add(
                new ComponentEventDescriptor(
                        event.get("name").getAsString(),
                        event.get("description").getAsString(),
                        new JsonSchema(event.get("schema"))
                )
            );
        }

        return events;
    }
}
