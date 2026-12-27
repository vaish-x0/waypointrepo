import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import NavBar from "../components/NavBar.tsx";

const font = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font" });

export const metadata = {
  title: "Waypoint — AI Financial Life Planner",
  description:
    "Plan your money around the life you want to live. Goal-first planning with exact math, plain-language AI explanations, and explicit user approval.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body>
        <NavBar />
        {children}
      </body>
    </html>
  );
}
