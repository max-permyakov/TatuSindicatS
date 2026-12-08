import type { Metadata } from "next";
import type { ReactNode } from "react";
import { StudioFooter, StudioHeader } from "../components/studio-chrome";
import "./globals.css";
import "./directory.css";

export const metadata: Metadata = {
  title: { default: "Синдикат — тату-студия в Красноярске", template: "%s · Синдикат" },
  description: "Художественные татуировки, пирсинг, перекрытие и удаление тату. Работы мастеров, цены и запись. Красноярск, проспект Металлургов, 8А.",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "Синдикат — тату-студия в Красноярске",
    description: "Татуировки, пирсинг и индивидуальные эскизы.",
    locale: "ru_RU",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="ru"><body><StudioHeader />{children}<StudioFooter /></body></html>;
}
