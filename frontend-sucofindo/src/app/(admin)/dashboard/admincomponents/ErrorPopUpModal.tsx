"use client";

import { motion, AnimatePresence } from "framer-motion";
import { IoAlertCircle } from "react-icons/io5";

type ErrorPopUpModalProps = {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    message?: string;
    showButton?: boolean;
    buttonLabel?: string;
};

const ErrorPopUpModal = ({
    isOpen,
    onClose,
    title = "Terjadi kesalahan",
    message = "Aksi gagal dilakukan. Silakan coba lagi.",
    showButton = true,
    buttonLabel = "Tutup",
}: ErrorPopUpModalProps) => {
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
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="error-modal-title"
                        className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl shadow-red-900/10 ring-1 ring-slate-200/80"
                        initial={{ scale: 0.92, opacity: 0, y: 12 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.96, opacity: 0, y: 8 }}
                        transition={{ type: "spring", stiffness: 380, damping: 28 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="h-1.5 bg-gradient-to-r from-red-600 via-rose-500 to-orange-500" />

                        <div className="px-6 pt-7 pb-6 text-center">
                            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-rose-600 shadow-lg shadow-red-500/25">
                                <IoAlertCircle
                                    className="h-9 w-9 text-white"
                                    aria-hidden
                                />
                            </div>

                            <h2
                                id="error-modal-title"
                                className="text-xl font-bold tracking-tight text-slate-900"
                            >
                                {title}
                            </h2>

                            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                {message}
                            </p>

                            {showButton && (
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="mt-6 w-full rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-red-500/20 transition hover:from-red-500 hover:to-rose-500 focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:ring-offset-2"
                                >
                                    {buttonLabel}
                                </button>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default ErrorPopUpModal;
