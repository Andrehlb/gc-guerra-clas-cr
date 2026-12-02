import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Guerra de Clãs ⚔️ | Clash Royale",
  description: "Consulte quem fez ou não as batalhas da Guerra de Clãs do seu Clã",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
