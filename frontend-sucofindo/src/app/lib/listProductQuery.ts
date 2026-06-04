export const LIST_PRODUCT_PATH = "/dashboard/list-product";

export type ListProductQueryState = {
    page: number;
    perPage: number;
    q: string;
    cat: string;
};

export const DEFAULT_LIST_PRODUCT_PER_PAGE = 9;

export function parseListProductSearchParams(
    params: URLSearchParams
): ListProductQueryState {
    const page = parseInt(params.get("page") ?? "1", 10);
    const perPage = parseInt(
        params.get("perPage") ?? String(DEFAULT_LIST_PRODUCT_PER_PAGE),
        10
    );
    return {
        page: Number.isFinite(page) && page > 0 ? page : 1,
        perPage:
            Number.isFinite(perPage) && perPage > 0
                ? perPage
                : DEFAULT_LIST_PRODUCT_PER_PAGE,
        q: params.get("q") ?? "",
        cat: params.get("cat") ?? "all",
    };
}

export function buildListProductSearchParams(
    state: Partial<ListProductQueryState>
): URLSearchParams {
    const p = new URLSearchParams();
    const page = state.page ?? 1;
    const perPage = state.perPage ?? DEFAULT_LIST_PRODUCT_PER_PAGE;
    const q = state.q ?? "";
    const cat = state.cat ?? "all";

    if (page > 1) p.set("page", String(page));
    if (perPage !== DEFAULT_LIST_PRODUCT_PER_PAGE) {
        p.set("perPage", String(perPage));
    }
    if (q.trim()) p.set("q", q.trim());
    if (cat !== "all") p.set("cat", cat);

    return p;
}

export function buildListProductPath(
    state: Partial<ListProductQueryState>
): string {
    const qs = buildListProductSearchParams(state).toString();
    return qs ? `${LIST_PRODUCT_PATH}?${qs}` : LIST_PRODUCT_PATH;
}

/** Aman untuk redirect setelah simpan — hanya path internal list-product. */
export function resolveListProductReturnPath(from: string | null): string {
    if (!from) return LIST_PRODUCT_PATH;
    try {
        const decoded = decodeURIComponent(from);
        if (
            decoded.startsWith(LIST_PRODUCT_PATH) &&
            !decoded.includes("//", LIST_PRODUCT_PATH.length)
        ) {
            return decoded;
        }
    } catch {
        /* ignore */
    }
    return LIST_PRODUCT_PATH;
}
