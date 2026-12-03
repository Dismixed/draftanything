import type { Metadata } from "next";
import { Barlow_Condensed } from "next/font/google";
import "./locked-in.css";

const display = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-li" });

/** Soft launch: reachable by link, kept out of search and off the lineup. */
export const metadata: Metadata = {
  title: "Locked In",
  description: "A daily ordering game. Ten things, one at a time. Lock each into a slot from 1 to 10 before you see the next.",
  robots: { index: false, follow: false },
};

export default function LockedInLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className={display.variable}>{children}</div>;
}
