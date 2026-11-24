export const pageSizes = [12, 25, 50] as const;
type StandardSize = (typeof pageSizes)[number];

export function readPageSize(value: unknown, fallback = 12) {
  return pageSizes.find((size) => value === size || value === String(size)) ?? fallback;
}

export function pageSizeQuery(size: number, defaultSize = 12) {
  return size === defaultSize ? "" : String(size);
}

export function tablePageNumbers(current: number, pages: number) {
  return [...new Set([1, current - 1, current, current + 1, pages])]
    .filter((page) => page >= 1 && page <= pages).sort((left, right) => left - right);
}

export function allowedPageSizes(defaultSize: number): readonly (StandardSize | number)[] {
  return defaultSize === 12 ? pageSizes : [defaultSize, ...pageSizes].sort((a, b) => a - b);
}
