import Image from "next/image"
import type { AboutImageVariant } from "@/app/data/aboutImages"

const variantConfig: Record<
    AboutImageVariant,
    { aspect: string; fit: string; frame: string; padding: string }
> = {
    photo: {
        aspect: "aspect-[16/10]",
        fit: "object-cover",
        frame: "bg-slate-100",
        padding: "",
    },
    illustration: {
        aspect: "aspect-[4/3]",
        fit: "object-contain",
        frame: "bg-slate-50",
        padding: "p-3 sm:p-4",
    },
    diagram: {
        aspect: "aspect-[16/10]",
        fit: "object-contain",
        frame: "bg-white",
        padding: "p-4 sm:p-6",
    },
}

type Props = {
    src: string
    alt: string
    variant?: AboutImageVariant
    objectPosition?: string
    className?: string
    sizes?: string
    priority?: boolean
}

export default function AboutImageFrame({
    src,
    alt,
    variant = "photo",
    objectPosition = "object-center",
    className = "",
    sizes = "(max-width: 768px) 100vw, 400px",
    priority,
}: Props) {
    const cfg = variantConfig[variant]

    return (
        <div
            className={`relative overflow-hidden ${cfg.aspect} ${cfg.frame} ${cfg.padding} ${className}`}
        >
            <Image
                src={src}
                alt={alt}
                fill
                priority={priority}
                sizes={sizes}
                className={`${cfg.fit} ${objectPosition}`}
            />
        </div>
    )
}
