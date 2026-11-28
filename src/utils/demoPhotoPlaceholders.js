const DEMO_PHOTO_PATH = /(?:^|\/)images\/(?:editorial\/|tiles\/|hero-villa-|websites-showcase-)/i;

const placeholderSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750"><rect width="1200" height="750" fill="#f1efe9"/><g fill="none" stroke="#a7a299" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><rect x="518" y="264" width="164" height="142" rx="18"/><circle cx="600" cy="329" r="34"/><path d="m544 450 91-87 86 87"/></g><text x="600" y="510" text-anchor="middle" fill="#77736c" font-family="Arial,sans-serif" font-size="28">Image placeholder</text></svg>`;

export const IMAGE_PLACEHOLDER_SOURCE = `data:image/svg+xml,${encodeURIComponent(placeholderSvg)}`;

export function isDemoPhotoSource(source) {
  if (typeof source !== "string" || !source.trim()) return false;
  try {
    return DEMO_PHOTO_PATH.test(new URL(source, "https://placeholder.invalid").pathname);
  } catch {
    return DEMO_PHOTO_PATH.test(source);
  }
}

/** Remove bundled demo-photo paths from CMS payloads and browser caches. */
export function withoutDemoPhotoReferences(value) {
  if (typeof value === "string") {
    if (isDemoPhotoSource(value)) return "";
    return value.replace(/url\((['"]?)([^)'\"]+)\1\)/gi, (match, _quote, source) => (
      isDemoPhotoSource(source) ? "none" : match
    ));
  }
  if (Array.isArray(value)) return value.map(withoutDemoPhotoReferences);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, withoutDemoPhotoReferences(child)]));
  }
  return value;
}
