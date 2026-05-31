import { Metadata } from "next"
import CardLogin from "./signincomponents/CardLogin"

export const metadata: Metadata = {
    title: "Masuk | ChainTrack",
    description: "Masuk sebagai mitra bisnis Sucofindo — ChainTrack",
    icons: {
        icon: "/icon.png",
    },
    openGraph: {
        title: "Masuk - ChainTrack",
        description: "Masuk sebagai mitra bisnis Sucofindo",
        url: "https://chaintrack.id/sign-in",
        images: [
            {
                url: "https://chaintrack.id/assets/icons/sucoffindo.png",
                width: 1200,
                height: 630,
                alt: "ChainTrack",
            },
        ],
    },
    robots: "index,follow",
}

export default function SignInPage() {
    return <CardLogin />
}
