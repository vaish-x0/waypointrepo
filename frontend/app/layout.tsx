import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import NavBar from "../components/NavBar.tsx";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font",
  weight: ["400", "500", "600", "700", "800"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["500", "600"],
});

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("waypoint-theme");var d=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches;var t=s==="dark"||s==="light"?s:(d?"dark":"light");document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;

export const metadata = {
  title: "Waypoint — Goal-First Financial Life Planner",
  description:
    "Plan your money around the life you want to live. Goal-first planning with exact whole-paise math, plain-language AI explanations, and explicit user approval.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <NavBar />
        {children}
      </body>
    </html>
  );
}
