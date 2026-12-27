const PREVIEW_LENGTH = 420

export function getContentPreview(content: string) {
  const preview = content.slice(0, PREVIEW_LENGTH).trimEnd()
  return preview.length < content.length ? `${preview} ...` : preview
}
