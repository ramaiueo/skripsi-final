/** Kelas form Manage User — teks gelap, kontras di background dashboard */
export const mu = {
    page: "mx-auto max-w-2xl pb-10 text-slate-800",
    card: "rounded-2xl border border-slate-200/80 bg-white p-6 shadow-md sm:p-8",
    title: "text-xl font-bold text-slate-900 sm:text-2xl",
    label: "mb-1.5 block text-sm font-semibold text-slate-700",
    input:
        "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20",
    inputDisabled:
        "w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-600 shadow-sm cursor-not-allowed",
    btnPrimary:
        "rounded-xl bg-blue-900 px-5 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-blue-800",
    btnSecondary:
        "rounded-xl bg-slate-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-500",
} as const
