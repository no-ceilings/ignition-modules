import waitForClientStore from './util/waitForClientStore'

const PROTOCOL = 'noceilings-copy-to-clipboard'

interface CopyToClipboardPayload {
    value: string
}

waitForClientStore((clientStore) => {
    clientStore.connection.handlers.set(
        PROTOCOL,
        (payload: CopyToClipboardPayload) => {
            void navigator.clipboard.writeText(payload.value)
        }
    )
})
