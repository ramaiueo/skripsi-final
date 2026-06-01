"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    IoClose,
    IoExpandOutline,
    IoInformationCircleOutline,
} from "react-icons/io5";
import { getImageUrl } from "@/app/lib/path";

export type ReturnPhotoDetail = {
    labelId?: string;
    productName?: string;
    reasonLabel?: string;
    description?: string | null;
    statusLabel?: string;
    metaLine?: string;
    createdAt?: string;
};

type Props = {
    photoUrl?: string;
    src?: string;
    alt?: string;
    thumbnailClassName?: string;
    detail?: ReturnPhotoDetail;
};

export default function ReturnPhotoLightbox({
    photoUrl,
    src: srcProp,
    alt = "Foto bukti return",
    thumbnailClassName,
    detail,
}: Props) {
    const [open, setOpen] = useState(false);
    const imageSrc = srcProp ?? (photoUrl ? getImageUrl(photoUrl) : "");
    if (!imageSrc) return null;

    useEffect(() => {
        if (!open) return;
        const onEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", onEsc);
        return () => {
            document.body.style.overflow = "";
            document.removeEventListener("keydown", onEsc);
        };
    }, [open]);

    const hasDetail =
        detail &&
        (detail.labelId ||
            detail.productName ||
            detail.reasonLabel ||
            detail.description);

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="group relative shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm ring-1 ring-slate-200/60 transition hover:border-blue-400 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                aria-label="Lihat foto bukti return"
            >
                <img
                    src={imageSrc}
                    alt={alt}
                    className={
                        thumbnailClassName ??
                        "h-40 w-40 object-cover sm:h-48 sm:w-48"
                    }
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2 pb-2 pt-8">
                    <span className="flex items-center justify-center gap-1 text-xs font-medium text-white">
                        <IoExpandOutline className="h-3.5 w-3.5" />
                        Lihat foto
                    </span>
                </span>
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
                        onClick={() => setOpen(false)}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Detail foto bukti return"
                    >
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm"
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.96, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: 12 }}
                            transition={{ type: "spring", damping: 28, stiffness: 320 }}
                            className="relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl shadow-blue-950/30"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-gradient-to-r from-blue-950 to-indigo-950 px-5 py-4 text-white sm:px-6">
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-medium uppercase tracking-widest text-blue-200/90">
                                        Bukti foto return
                                    </p>
                                    <h3 className="mt-1 truncate text-lg font-semibold sm:text-xl">
                                        {detail?.productName ?? "Detail return"}
                                    </h3>
                                    {detail?.labelId && (
                                        <p className="mt-1 font-mono text-xs text-blue-100/80 sm:text-sm">
                                            {detail.labelId}
                                        </p>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="shrink-0 rounded-lg bg-white/10 p-2 transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/50"
                                    aria-label="Tutup"
                                >
                                    <IoClose className="h-6 w-6" />
                                </button>
                            </div>

                            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row">
                                {/* Image */}
                                <div className="flex items-center justify-center bg-slate-100 p-4 sm:p-6 lg:min-h-[320px] lg:w-[58%] lg:border-r lg:border-slate-200">
                                    <div className="relative w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-inner">
                                        <img
                                            src={imageSrc}
                                            alt={alt}
                                            className="max-h-[50vh] w-full object-contain lg:max-h-[55vh]"
                                        />
                                    </div>
                                </div>

                                {/* Details */}
                                <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6 lg:max-w-[42%]">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                                        <IoInformationCircleOutline className="h-5 w-5 text-blue-900" />
                                        Informasi laporan
                                    </div>

                                    {detail?.statusLabel && (
                                        <div>
                                            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                                Status
                                            </p>
                                            <span className="mt-1 inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-900">
                                                {detail.statusLabel}
                                            </span>
                                        </div>
                                    )}

                                    {detail?.reasonLabel && (
                                        <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3">
                                            <p className="text-xs font-medium uppercase tracking-wide text-amber-800/80">
                                                Alasan return
                                            </p>
                                            <p className="mt-1 text-base font-semibold text-amber-950">
                                                {detail.reasonLabel}
                                            </p>
                                        </div>
                                    )}

                                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                            Deskripsi / keterangan
                                        </p>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-800">
                                            {detail?.description?.trim() ? (
                                                detail.description
                                            ) : (
                                                <span className="italic text-slate-500">
                                                    Tidak ada deskripsi tambahan
                                                </span>
                                            )}
                                        </p>
                                    </div>

                                    {(detail?.metaLine || detail?.createdAt) && (
                                        <div className="mt-auto space-y-1 border-t border-slate-200 pt-4 text-xs text-slate-500">
                                            {detail.metaLine && (
                                                <p>{detail.metaLine}</p>
                                            )}
                                            {detail.createdAt && (
                                                <p>
                                                    Dilaporkan:{" "}
                                                    {new Date(
                                                        detail.createdAt
                                                    ).toLocaleString("id-ID", {
                                                        dateStyle: "long",
                                                        timeStyle: "short",
                                                    })}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {!hasDetail && (
                                        <p className="text-sm text-slate-500">
                                            Klik di luar popup atau tombol tutup
                                            untuk kembali.
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="border-t border-slate-200 bg-slate-50 px-5 py-3 sm:px-6">
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="w-full rounded-lg bg-blue-900 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800 sm:w-auto sm:px-8"
                                >
                                    Tutup
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
