"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import LabIcon from "./lab-icon";
import { dashboardHref, roleNavigation, type DashboardRole } from "@/features/lab-dashboard/config";
import { dashboardSnapshots } from "@/features/lab-dashboard/demo-data";
import ProfileMenu from "./profile-menu";
import DemoSessionMonitor from "@/components/demo-auth/session-monitor";
import MobileNavigation from "./mobile-navigation";
import NavigationIcon from "./navigation-icon";
import LogoutButton from "@/components/demo-auth/logout-button";
import type { DemoUser } from "@/features/demo-auth/types";

function Sidebar({ role, onNavigate }: { role: DashboardRole; onNavigate?: () => void }) {
  const pathname = usePathname();
  return <>
    <Link href={dashboardHref(role, "")} className="lab-brand" onClick={onNavigate} aria-label="NU Fairview dashboard"><img src="/design/logo.png" width="61" height="69" alt="NU Fairview crest" /><div className="workspace-brand-copy"><strong>NU Fairview</strong><span>Laboratory Services</span></div></Link>
    <nav className="lab-nav" aria-label={`${role === "dean" ? "Dean" : role === "faculty" ? "Faculty" : "Class Representative"} navigation`}>
      {roleNavigation[role].map(({ slug, label, icon }) => {
        const href = dashboardHref(role, slug);
        return <Link key={slug} href={href} onClick={onNavigate} className={`lab-nav-link ${pathname === href ? "is-active" : ""}`} aria-current={pathname === href ? "page" : undefined}><NavigationIcon slug={slug} fallback={<LabIcon name={icon} />} /><span>{label}</span></Link>;
      })}
    </nav>
    <div className="workspace-sidebar-actions"><LogoutButton className="lab-nav-link" icon={<LabIcon name="logout" />} onLogout={onNavigate} /></div>
  </>;
}

export default function LabDashboardShell({ role, children, user }: { role: DashboardRole; children: React.ReactNode; user: DemoUser }) {
  const pathname = usePathname();
  return <DemoSessionMonitor role={role}><div className="lab-dashboard-shell">
    <aside className="lab-sidebar"><Sidebar role={role} /></aside>
    <div className="lab-workspace"><header className="lab-topbar"><MobileNavigation label="Dashboard navigation" desktopQuery="(min-width: 861px)" triggerClassName="lab-menu-button lab-icon-button" dialogClassName="lab-mobile-nav" closeClassName="lab-mobile-close lab-icon-button" menuIcon={<LabIcon name="menu" />} closeIcon={<LabIcon name="close" />}>{(close) => <Sidebar role={role} onNavigate={close} />}</MobileNavigation><p><span>Physics and Circuits </span>Laboratory Management<span> System</span></p><div className="lab-topbar-actions">{role !== "dean" && <Link href={dashboardHref(role, "notifications")} className="lab-icon-button lab-topbar-notifications" aria-label={`${dashboardSnapshots[role].notificationCount} demo notifications`}><LabIcon name="bell" /><span /></Link>}<span className="lab-topbar-separator" /><ProfileMenu displayName={user.displayName} profileHref={dashboardHref(role, "profile")} /></div></header><div key={pathname} className="workspace-page-transition">{children}</div></div>
  </div></DemoSessionMonitor>;
}
