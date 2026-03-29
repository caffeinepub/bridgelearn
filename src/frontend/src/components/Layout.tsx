import {
  BookOpen,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";
import type { Page } from "../App";
import type { UserProfile } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { Button } from "./ui/button";

const navItems = [
  { id: "dashboard" as Page, icon: LayoutDashboard, label: "Dashboard" },
  { id: "assessment" as Page, icon: ClipboardList, label: "Gap Assessment" },
  { id: "learning" as Page, icon: BookOpen, label: "Learning Path" },
  { id: "mentoring" as Page, icon: Users, label: "Peer Mentoring" },
  { id: "bootcamp" as Page, icon: Zap, label: "Bootcamp" },
];

interface Props {
  children: ReactNode;
  page: Page;
  setPage: (p: Page) => void;
  userProfile: UserProfile;
  isAdmin: boolean;
}

export default function Layout({
  children,
  page,
  setPage,
  userProfile,
  isAdmin,
}: Props) {
  const { clear } = useInternetIdentity();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const items = isAdmin
    ? [
        ...navItems,
        { id: "admin" as Page, icon: Settings, label: "Admin Panel" },
      ]
    : navItems;

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col w-64 bg-sidebar text-sidebar-foreground transition-transform duration-300
          md:relative md:translate-x-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center gap-2 px-5 py-5 border-b border-sidebar-border">
          <GraduationCap className="w-6 h-6 text-indigo-300" />
          <span className="text-lg font-bold tracking-tight">BridgeLearn</span>
          <button
            type="button"
            className="ml-auto md:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-4 border-b border-sidebar-border">
          <div className="text-xs text-sidebar-foreground/50 uppercase tracking-wider mb-1">
            Logged in as
          </div>
          <div className="font-medium text-sm truncate">{userProfile.name}</div>
          <div className="text-xs text-sidebar-foreground/60 capitalize">
            {userProfile.profileType.__kind__}
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {items.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => {
                setPage(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                page === item.id
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "hover:bg-sidebar-accent text-sidebar-foreground/80 hover:text-sidebar-foreground"
              }`}
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="px-3 pb-4">
          <Button
            variant="ghost"
            className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
            onClick={clear}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
          onKeyDown={() => setSidebarOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center gap-3 px-4 py-3 bg-card border-b border-border md:hidden">
          <button type="button" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-semibold">BridgeLearn</span>
        </header>
        <main className="flex-1 overflow-y-auto bg-background p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
