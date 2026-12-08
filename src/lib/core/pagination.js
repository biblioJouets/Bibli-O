export function parsePage(searchParams, { pageSize = 50, maxPageSize = 100 } = {}) {
  const rawPage = parseInt(searchParams?.get?.("page") || "1", 10);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const rawSize = parseInt(searchParams?.get?.("pageSize") || String(pageSize), 10);
  const size = Number.isInteger(rawSize)
    ? Math.min(maxPageSize, Math.max(1, rawSize))
    : pageSize;
  return { page, pageSize: size, skip: (page - 1) * size, take: size };
}
