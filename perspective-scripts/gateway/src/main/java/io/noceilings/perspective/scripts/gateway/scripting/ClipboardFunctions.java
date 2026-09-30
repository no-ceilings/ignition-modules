package io.noceilings.perspective.scripts.gateway.scripting;

import com.inductiveautomation.ignition.common.BundleUtil;
import com.inductiveautomation.ignition.common.script.builtin.KeywordArgs;
import com.inductiveautomation.ignition.common.script.builtin.PyArgumentMap;
import com.inductiveautomation.ignition.common.script.hints.JythonElement;
import com.inductiveautomation.ignition.gateway.model.GatewayContext;
import com.inductiveautomation.perspective.gateway.GatewayHook.PerspectiveGatewayContext;
import com.inductiveautomation.perspective.gateway.api.Page;
import com.inductiveautomation.perspective.gateway.api.PerspectiveContext;
import com.inductiveautomation.perspective.gateway.model.MessageChannel;
import com.inductiveautomation.perspective.gateway.model.PageModel;
import com.inductiveautomation.perspective.gateway.script.AbstractScriptingFunctions;
import com.inductiveautomation.ignition.common.gson.JsonObject;
import org.python.core.PyObject;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;
import java.util.function.BiConsumer;

public class ClipboardFunctions extends AbstractScriptingFunctions {
    static {
        BundleUtil.get().addBundle(
                ClipboardFunctions.class.getSimpleName(),
                ClipboardFunctions.class.getClassLoader(),
                ClipboardFunctions.class.getName().replace('.', '/')
        );
    }

    private static final long TIMEOUT_SECONDS = 5L;

    private final PerspectiveGatewayContext context;
    private final ConcurrentHashMap<String, CompletableFuture<Boolean>> requestsInProgress =
            new ConcurrentHashMap<>();

    public ClipboardFunctions(GatewayContext gatewayContext) {
        this.context = (PerspectiveGatewayContext) PerspectiveContext.get(gatewayContext);
    }

    @Override
    protected PerspectiveContext getContext() {
        return context;
    }

    @SuppressWarnings("unused")
    private void onClipboardResolve(MessageChannel messageChannel, ClipboardResolveMsg message) {
        CompletableFuture<Boolean> future = requestsInProgress.get(message.id);
        if (future != null) {
            future.complete(message.success);
        }
    }

    private void registerHandlers(Page page) throws Exception {
        if (!(page instanceof PageModel)) {
            throw new IllegalStateException(
                    "Perspective page does not expose the expected PageModel handler registry."
            );
        }

        Field handlersField = PageModel.class.getDeclaredField("handlers");
        handlersField.setAccessible(true);
        Object handlers = handlersField.get(page);

        Method register = handlers.getClass().getMethod(
                "register",
                String.class,
                BiConsumer.class,
                Class.class
        );
        register.setAccessible(true);

        BiConsumer<MessageChannel, ClipboardResolveMsg> handler = this::onClipboardResolve;
        register.invoke(
                handlers,
                ClipboardResolveMsg.PROTOCOL,
                handler,
                ClipboardResolveMsg.class
        );
    }

    @JythonElement(docBundlePrefix = "ClipboardFunctions")
    @KeywordArgs(
            names = {"value"},
            types = {String.class}
    )
    public boolean copyToClipboard(PyObject[] args, String[] keywords) throws Exception {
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

        CompletableFuture<Boolean> future = new CompletableFuture<>();
        String id = UUID.randomUUID().toString();
        requestsInProgress.put(id, future);

        try {
            operateOnPage(PyArgumentMap.empty(), page -> {
                registerHandlers(page);
                sendCopyMessage(page, id, value);
            });

            return future.get(TIMEOUT_SECONDS, TimeUnit.SECONDS);
        } finally {
            requestsInProgress.remove(id);
        }
    }

    private static void sendCopyMessage(Page page, String id, String value) throws Exception {
        JsonObject payload = new JsonObject();
        payload.addProperty("id", id);
        payload.addProperty("value", value);
        page.send("noceilings-copy-to-clipboard", payload.toString());
    }
}
