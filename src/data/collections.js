// Independently addressable slots for the two collection card rows.
export const defaultCollections = Array.from({ length: 12 }, (_, index) => {
  const number = String(index + 1).padStart(2, "0");
  return { id: "collection-" + number, title: "Collection " + number, cover: "", photos: [] };
});
