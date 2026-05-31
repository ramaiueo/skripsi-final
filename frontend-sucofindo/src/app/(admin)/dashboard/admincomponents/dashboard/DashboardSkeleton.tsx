export default function DashboardSkeleton() {
    return (
        <div className="mx-auto max-w-7xl animate-pulse space-y-8">
            <div className="h-36 rounded-2xl bg-blue-200/40" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-28 rounded-2xl bg-white/60 ring-1 ring-blue-100/80" />
                ))}
            </div>
            <div className="h-72 rounded-2xl bg-white/60 ring-1 ring-blue-100/80" />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="h-24 rounded-2xl bg-white/60 ring-1 ring-blue-100/80" />
                ))}
            </div>
        </div>
    )
}
