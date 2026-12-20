const MAX_SLOTS = 7;

export function getPageSlots(page: number, pageCount: number) {
  if (pageCount <= MAX_SLOTS) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }
  const middle = Math.min(Math.max(page, 4), pageCount - 3);
  return [
    1,
    middle === 4 ? 2 : null,
    middle - 1,
    middle,
    middle + 1,
    middle === pageCount - 3 ? pageCount - 1 : null,
    pageCount,
  ];
}
