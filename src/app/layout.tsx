import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";

// Szövegtörzs és kezelőfelület
const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// Címsorok és a FIX-N felirat (a szórólap keskeny, vastag nagybetűihez illik)
const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Fix-N Karbantartás",
    default: "Fix-N Karbantartás | Megoldás egy helyen",
  },
  description: "Villanyszerelés, víz- és gépészeti munkák, alpin munkák, klímatisztítás és egyéb karbantartás Kecskeméten és környékén, online árkalkulátorral és hibabejelentéssel.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="hu"
      className={`${barlow.variable} ${barlowCondensed.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-slate-700">{children}</body>
    </html>
  );
}
