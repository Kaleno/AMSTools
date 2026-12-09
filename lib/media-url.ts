/** Build `/api/media/...` URLs; optional version busts browser cache after overwrite. */
export function mediaUrl(relativePath: string, options?: { version?: Date | number | null; download?: boolean }) {
  const encoded = relativePath
    .split("/")
    .filter((segment) => segment.length > 0)
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  const params = new URLSearchParams();
  if (options?.download) params.set("download", "1");
  const version = options?.version instanceof Date ? options.version.getTime() : options?.version;
  if (version != null && Number.isFinite(version)) params.set("v", String(version));
  const query = params.toString();
  return `/api/media/${encoded}${query ? `?${query}` : ""}`;
}

export function logoMediaUrl(relativePath: string, version?: Date | number | null) {
  return mediaUrl(relativePath, { version });
}
