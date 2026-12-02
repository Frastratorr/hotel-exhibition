
const ID_PREFIX = "SCN";

export function generateSceneId(
  existingIds: string[] = []
): string {
  let id = "";

  do {
    const randomPart = crypto.randomUUID()
      .replace(/-/g, "")
      .slice(0, 8)
      .toUpperCase();

    id = `${ID_PREFIX}-${randomPart}`;
  } while (existingIds.includes(id));

  return id;
}
