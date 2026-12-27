export function parseShowId(rawShowId: string): number | null {
  const showId = Number(rawShowId);
  if (!/^[1-9]\d*$/.test(rawShowId) || !Number.isSafeInteger(showId)) {
    return null;
  }
  return showId;
}
