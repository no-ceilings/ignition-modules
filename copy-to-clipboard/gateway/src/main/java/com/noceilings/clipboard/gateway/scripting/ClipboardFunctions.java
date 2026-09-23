package com.noceilings.clipboard.gateway.scripting;

import com.inductiveautomation.ignition.common.script.builtin.KeywordArgs;
import com.inductiveautomation.ignition.common.script.builtin.PyArgumentMap;
import com.inductiveautomation.ignition.common.script.hints.JythonElement;
import com.inductiveautomation.ignition.gateway.model.GatewayContext;
import com.inductiveautomation.perspective.gateway.GatewayHook.PerspectiveGatewayContext;
import com.inductiveautomation.perspective.gateway.api.Page;
import com.inductiveautomation.perspective.gateway.model.MessageChannelException;
import com.inductiveautomation.perspective.gateway.script.AbstractScriptingFunctions;
import com.inductiveautomation.perspective.gateway.api.PerspectiveContext;
import com.inductiveautomation.ignition.common.gson.JsonObject;
import com.noceilings.clipboard.common.ClipboardResources;
import org.python.core.PyObject;

public class ClipboardFunctions extends AbstractScriptingFunctions {
    private final PerspectiveGatewayContext context;

    public ClipboardFunctions(GatewayContext gatewayContext) {
        this.context = (PerspectiveGatewayContext) PerspectiveContext.get(gatewayContext);
    }

    @Override
    protected PerspectiveContext getContext() {
        return context;
    }

    @JythonElement
    @KeywordArgs(
            names = {"value"},
            types = {String.class}
    )
    public void copyToClipboard(PyObject[] args, String[] keywords) throws Exception {
        PyArgumentMap arguments = PyArgumentMap.interpretPyArgs(
                args,
                keywords,
                new String[]{"value"},
                new Class<?>[]{String.class}
        );

        String value = arguments.getStringArg("value");
        if (value == null) {
            throw new IllegalArgumentException("value must not be null.");
        }

        operateOnPage(PyArgumentMap.empty(), page -> sendCopyMessage(page, value));
    }

    private static void sendCopyMessage(Page page, String value) throws MessageChannelException {
        JsonObject payload = new JsonObject();
        payload.addProperty("value", value);
        page.send(ClipboardResources.COPY_PROTOCOL, payload.toString());
    }
}
