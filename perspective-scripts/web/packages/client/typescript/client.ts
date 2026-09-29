import waitForClientStore from './util/waitForClientStore'
import copyToClipboard from './scripts/clipboard'

const COPY_PROTOCOL = 'noceilings-copy-to-clipboard'
const RESOLVE_PROTOCOL = 'noceilings-copy-to-clipboard-resolve'

type CopyToClipboardPayload = {
    id: string
    value: string
}

waitForClientStore((clientStore) => {
    clientStore.connection.handlers.set(
        COPY_PROTOCOL,
        async (payload: CopyToClipboardPayload) => {
            const success = await copyToClipboard(payload.value)

            clientStore.connection.send(RESOLVE_PROTOCOL, {
                id: payload.id,
                success,
            })
        }
    )
})
