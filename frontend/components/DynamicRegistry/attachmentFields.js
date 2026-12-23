// The file list only documents object_id and FILE_NAME, so the rest is read from whichever name the service uses
export const pick = (item, keys) => keys.map(key => item?.[key]).find(value => value !== undefined && value !== null && value !== '')
export const fileSize = (item) => pick(item, ['FILE_SIZE', 'file_size', 'SIZE', 'size'])
export const fileDate = (item) => pick(item, ['dt_insert', 'DT_INSERT', 'FILE_DATE', 'UPLOAD_DATE'])

export const formatSize = (bytes) => {
    const size = Number(bytes)
    if (!size && size !== 0) return '—'
    if (size < 1024) return `${size} B`
    const kilobytes = Math.round(size / 1024)
    if (kilobytes < 1024) return `${kilobytes} KB`
    return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

export const formatDate = (value) => {
    if (!value) return '—'
    const date = new Date(value)
    if (isNaN(date)) return String(value)
    return date.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
