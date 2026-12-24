import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
const font = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font" });
export const metadata = { title: "Waypoint" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={font.variable}><body>{children}</body></html>;
}
