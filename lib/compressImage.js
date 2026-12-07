// Client-side: resize and re-encode an image as WebP before uploading, to cut
// Supabase Storage size and egress. Falls back to the original file on failure.
export async function compressImage(file, { maxSize = 1600, quality = 0.8 } = {}) {
  if (!file?.type?.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') {
    return file
  }

  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
    const width = Math.round(bitmap.width * scale)
    const height = Math.round(bitmap.height * scale)

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height)
    bitmap.close?.()

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
    if (!blob || blob.size >= file.size) return file

    const baseName = (file.name || 'image').replace(/\.[^.]+$/, '')
    return new File([blob], `${baseName}.webp`, { type: 'image/webp' })
  } catch {
    return file
  }
}

export const randomFileName = (file) => {
  const ext = (file.name || '').split('.').pop() || 'webp'
  return `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
}
