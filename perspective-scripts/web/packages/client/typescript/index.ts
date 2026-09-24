import { ClientStore } from '@inductiveautomation/perspective-client'

interface PerspectiveWindow extends Window {
    __client?: ClientStore
}

export function getClientStore(): ClientStore | undefined {
    const clientStore = (window as PerspectiveWindow).__client

    if (!clientStore) {
        return undefined
    }

    return clientStore
}
