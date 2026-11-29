const DEMO_PHOTO_PATH = /(?:^|\/)images\/(?:editorial\/|tiles\/|hero-villa-|websites-showcase-)/i;

// A neutral empty image slot: no visible instructional text, and a small
// centered image mark that stays proportional in both wide and tall crops.
const placeholderSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750"><rect width="1200" height="750" fill="#f1efe9"/><g fill="none" stroke="#c4c0b8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><rect x="562" y="338" width="76" height="60" rx="8"/><circle cx="582" cy="356" r="7"/><path d="m570 386 20-19 15 13 9-8 16 14"/></g></svg>`;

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
