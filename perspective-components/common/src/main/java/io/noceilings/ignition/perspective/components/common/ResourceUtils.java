package io.noceilings.ignition.perspective.components.common;

import com.inductiveautomation.ignition.common.gson.JsonObject;
import com.inductiveautomation.ignition.common.gson.JsonParser;

import java.io.InputStream;
import java.io.InputStreamReader;

public class ResourceUtils {
    public static JsonObject getJson(InputStream stream) {
        return JsonParser.parseReader(new InputStreamReader(stream)).getAsJsonObject();
    }
}
