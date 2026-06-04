"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IoCheckmarkCircle, IoDocumentText } from "react-icons/io5";

type SuccessModalProps = {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    message?: string;
    details?: string[];
    showButton?: boolean;
    buttonLabel?: string;
    redirectHint?: string;
    autoCloseMs?: number;
};

const SuccessModal = ({
    isOpen,
    onClose,
    title = "Berhasil",
    message,
    details,
    showButton = true,
    buttonLabel = "Mengerti",
    redirectHint,
    autoCloseMs,
}: SuccessModalProps) => {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        if (!isOpen || !autoCloseMs) {
            setProgress(0);
            return;
        }
        setProgress(0);
        const start = performance.now();
        let frame: number;
        const tick = (now: number) => {
            const pct = Math.min(100, ((now - start) / autoCloseMs) * 100);
            setProgress(pct);
            if (pct < 100) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [isOpen, autoCloseMs]);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    role="presentation"
                >
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="success-modal-title"
                        className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl shadow-teal-900/15 ring-1 ring-slate-200/80"
                        initial={{ scale: 0.92, opacity: 0, y: 12 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.96, opacity: 0, y: 8 }}
                        transition={{ type: "spring", stiffness: 380, damping: 28 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="h-1.5 bg-gradient-to-r from-teal-600 via-emerald-500 to-cyan-500" />

                        <div className="px-6 pt-7 pb-6 text-center">
                            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-600 shadow-lg shadow-teal-500/30">
                                <IoCheckmarkCircle
                                    className="h-9 w-9 text-white"
                                    aria-hidden
                                />
                            </div>

                            <h2
                                id="success-modal-title"
                                className="text-xl font-bold tracking-tight text-slate-900"
                            >
                                {title}
                            </h2>

                            {message && (
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                    {message}
                                </p>
                            )}

                            {details && details.length > 0 && (
                                <ul className="mt-5 space-y-2.5 rounded-xl border border-emerald-100 bg-emerald-50/60 px-4 py-3.5 text-left">
                                    {details.map((item) => (
                                        <li
                                            key={item}
                                            className="flex items-start gap-2.5 text-sm text-slate-700"
                                        >
                                            <IoDocumentText
                                                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                                                aria-hidden
                                            />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            {redirectHint && (
                                <p className="mt-4 text-xs font-medium text-teal-700/90">
                                    {redirectHint}
                                </p>
                            )}

                            {showButton && (
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="mt-6 w-full rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-teal-500/25 transition hover:from-teal-500 hover:to-emerald-500 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:ring-offset-2"
                                >
                                    {buttonLabel}
                                </button>
                            )}
                        </div>

                        {autoCloseMs != null && autoCloseMs > 0 && (
                            <div className="h-1 bg-slate-100">
                                <div
                                    className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-[width] duration-75 ease-linear"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default SuccessModal;
