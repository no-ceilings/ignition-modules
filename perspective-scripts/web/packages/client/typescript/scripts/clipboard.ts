const copyToClipboard = async (text: string): Promise<boolean> => {
    if (navigator.clipboard?.writeText) {
        try {
            await navigator.clipboard.writeText(text)
            return true
        } catch (error) {
            console.warn(
                'Clipboard API failed, attempting legacy copy.',
                error
            )
        }
    }

    const textarea = document.createElement('textarea')

    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.top = '0'
    textarea.style.left = '0'
    textarea.style.position = 'fixed'

    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()

    try {
        return document.execCommand('copy')
    } catch (error) {
        console.warn('Text was not copied to clipboard.', error)
        return false
    } finally {
        document.body.removeChild(textarea)
    }
}

export default copyToClipboard