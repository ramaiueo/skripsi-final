"use client";

import type { ReturnStatus } from "@/app/hooks/useReturns";
import {
    RETURN_FLOW_STEPS,
    getActiveStepIndex,
} from "@/app/lib/returnFlowConfig";

type Props = {
    status: ReturnStatus;
    compact?: boolean;
};

export default function ReturnFlowStepper({ status, compact = false }: Props) {
    const activeIdx = getActiveStepIndex(status);
    const isRejected = status === "REJECTED";
    const isCompleted = status === "COMPLETED";

    return (
        <div
            className={
                compact
                    ? "mt-3"
                    : "rounded-xl border border-slate-200 bg-slate-50/80 p-4"
            }
        >
            {!compact && (
                <p className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-500">
                    Alur return
                </p>
            )}
            <ol className="flex flex-col gap-0 sm:flex-row sm:items-start sm:gap-0">
                {RETURN_FLOW_STEPS.map((step, index) => {
                    const stepNum = index + 1;
                    let state: "done" | "active" | "pending" | "rejected" =
                        "pending";
                    if (isRejected && index === Math.max(0, activeIdx - 1)) {
                        state = "rejected";
                    } else if (isCompleted || index < activeIdx) {
                        state = "done";
                    } else if (index === activeIdx && !isRejected) {
                        state = "active";
                    }

                    return (
                        <li
                            key={step.key}
                            className="relative flex flex-1 flex-col sm:items-center sm:px-2"
                        >
                            {index > 0 && (
                                <span
                                    className="absolute left-4 top-4 hidden h-0.5 w-full -translate-x-1/2 bg-slate-200 sm:block sm:left-0 sm:top-5 sm:h-0.5 sm:w-full"
                                    aria-hidden
                                />
                            )}
                            <div className="flex items-start gap-3 sm:flex-col sm:items-center sm:text-center">
                                <span
                                    className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                        state === "done"
                                            ? "bg-emerald-600 text-white"
                                            : state === "active"
                                              ? "bg-blue-600 text-white ring-4 ring-blue-100"
                                              : state === "rejected"
                                                ? "bg-red-600 text-white"
                                                : "bg-slate-200 text-slate-600"
                                    }`}
                                >
                                    {state === "done" ? "✓" : stepNum}
                                </span>
                                <div className="pb-4 sm:pb-0">
                                    <p
                                        className={`text-sm font-semibold ${
                                            state === "active"
                                                ? "text-blue-900"
                                                : state === "rejected"
                                                  ? "text-red-800"
                                                  : "text-slate-800"
                                        }`}
                                    >
                                        {step.label}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {step.description}
                                    </p>
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}
