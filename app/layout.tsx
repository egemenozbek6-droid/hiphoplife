import "./globals.css";
export const metadata = { title: "Yeraltından Zirveye" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="tr"><body>{children}</body></html>;
}
