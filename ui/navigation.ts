import { FlaskConical, Activity, BarChart3, Bot, CalendarClock, CandlestickChart, FileText, FolderKanban, Layers, Settings, WalletCards } from "lucide-react";

// 내 순서: 자주 쓰는 것 3개를 위에, 나머지는 아래 묶음으로.
export const NAVIGATION_GROUPS = [
  { id: "research", items: [
    { id: "reports", to: "/reports", icon: FileText },
    { id: "agent", to: "/", icon: Bot },
    { id: "paperTrading", to: "/paper-trading", icon: FlaskConical },
  ] },
  { id: "analysis", items: [
    { id: "projects", to: "/projects", icon: FolderKanban },
    { id: "researchLab", to: "/research-lab", icon: FlaskConical },
    { id: "alphaZoo", to: "/alpha-zoo", icon: Layers },
    { id: "correlation", to: "/correlation", icon: BarChart3 },
    { id: "portfolio", to: "/portfolio", icon: WalletCards },
    { id: "optionsLab", to: "/options", icon: CandlestickChart },
  ] },
  { id: "automation", items: [
    { id: "scheduled", to: "/scheduled", icon: CalendarClock },
    { id: "runtime", to: "/runtime", icon: Activity },
    { id: "settings", to: "/settings", icon: Settings },
  ] },
] as const;

export type NavigationItem = typeof NAVIGATION_GROUPS[number]["items"][number];

export function isNavigationActive(to: string, pathname: string): boolean {
  return to === "/" ? pathname === "/" || pathname === "/agent"
    : pathname === to || pathname.startsWith(`${to}/`);
}
