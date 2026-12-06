import "./variables.css";
import AxiosInitializer from "@/components/hepler/AxiosInitializer";
import "@/config/axios";
import { DeviceProvider } from "@/context/DeviceContext";
import StyledComponentsRegistry from "@/lib/styled-components-registry";
import QueryProvider from "@/utils/QueryProvider";
import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import { headers } from "next/headers";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./globals.css";
import { ReactNode } from "react";
import { getScreenType } from "@/utils/screen-type";
import { defaultRouteLang, supportedLangs } from "@/config/constants";
import { LANG_HEADER_NAME } from "@/constants/headers";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
});

export const metadata: Metadata = {
  title: "Need4Deed",
  description: "Need4Deed application for volunteers, RACs, and back office",
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default async function RootLayout({ children }: RootLayoutProps) {
  const headersList = await headers();
  const initialScreenType = getScreenType(headersList);
  const langHeader = headersList.get(LANG_HEADER_NAME);
  const lang = langHeader && supportedLangs.includes(langHeader) ? langHeader : defaultRouteLang;

  return (
    <html lang={lang} className={figtree.variable}>
      <head>
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
          rel="stylesheet"
          integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH"
          crossOrigin="anonymous"
        />
      </head>
      <AxiosInitializer />
      <body>
        <StyledComponentsRegistry>
          <QueryProvider>
            <DeviceProvider initialScreenType={initialScreenType}>{children}</DeviceProvider>
          </QueryProvider>
        </StyledComponentsRegistry>

        <ToastContainer />
      </body>
    </html>
  );
}
