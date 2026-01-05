import type React from "react"
import type { Metadata } from "next"
import { Inter, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Academicy Design - Recursos para Designers",
  description:
    "Plataforma de recursos gratuitos para designers. Baixe texturas, fonts, PSDs, elementos e fundos de alta qualidade.",
  keywords: ["design", "recursos", "texturas", "fonts", "PSD", "elementos", "fundos", "gratuito"],
  authors: [{ name: "Academicy Design" }],
  openGraph: {
    title: "Academicy Design - Recursos para Designers",
    description: "Plataforma de recursos gratuitos para designers",
    type: "website",
  },
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={`font-sans antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
