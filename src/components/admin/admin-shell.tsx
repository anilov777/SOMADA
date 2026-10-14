"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AdminIcon from "./admin-icon";
import { adminBasePath, adminNavigation } from "./navigation";
import ProfileMenu from "@/components/dashboard/profile-menu";
import DemoSessionMonitor from "@/components/demo-auth/session-monitor";
import type { DemoUser } from "@/features/demo-auth/types";
import MobileNavigation from "@/components/dashboard/mobile-navigation";
import NavigationIcon from "@/components/dashboard/navigation-icon";
import LogoutButton from "@/components/demo-auth/logout-button";

export type AdminWorkspace = { basePath: string; label: string; navigation: typeof adminNavigation; homeSlug: string; laboratoryLabel?: string };
const headlabWorkspace: AdminWorkspace = { basePath: adminBasePath, label: "Admin navigation", navigation: adminNavigation, homeSlug: "overview" };
const workspaceHref = (workspace: AdminWorkspace, slug: string) => `${workspace.basePath}${slug ? `/${slug}` : ""}`;

function Sidebar({ workspace, onNavigate }: { workspace: AdminWorkspace; onNavigate?: () => void }) {
  const pathname = usePathname();
  return <>
    <Link href={workspaceHref(workspace, workspace.homeSlug)} className="admin-brand" onClick={onNavigate} aria-label="NU Fairview dashboard">
      <img src="/design/logo.png" width="61" height="69" alt="NU Fairview crest" />
      <div className="workspace-brand-copy"><strong>NU Fairview</strong><span>Laboratory Services</span></div>
    </Link>
    {workspace.laboratoryLabel && <p className="staff-scope-label">{workspace.laboratoryLabel}</p>}
    <nav aria-label={workspace.label} className="admin-nav">
      {workspace.navigation.map(({ slug, label, icon }) => { const href = workspaceHref(workspace, slug); return <Link key={slug} href={href} onClick={onNavigate} className={`admin-nav-link ${pathname === href ? "is-active" : ""}`} aria-current={pathname === href ? "page" : undefined}><NavigationIcon slug={slug} fallback={<AdminIcon name={icon} />} /><span>{label}</span></Link>; })}
    </nav>
    <div className="workspace-sidebar-actions"><LogoutButton className="admin-nav-link" icon={<AdminIcon name="logout" />} onLogout={onNavigate} /></div>
  </>;
}

export default function AdminShell({ user, children, workspace = headlabWorkspace }: { user: DemoUser; children: React.ReactNode; workspace?: AdminWorkspace }) {
  const pathname = usePathname();
  return <DemoSessionMonitor role={user.role}><div className="admin-shell">
    <aside className="admin-sidebar"><Sidebar workspace={workspace} /></aside>
    <div className="admin-workspace">
      <header className="admin-topbar">
        <MobileNavigation label={workspace.label} desktopQuery="(min-width: 801px)" triggerClassName="admin-menu-button admin-icon-button" dialogClassName="admin-mobile-nav" closeClassName="admin-mobile-close admin-icon-button" menuIcon={<AdminIcon name="menu" />} closeIcon={<AdminIcon name="close" />}>{(close) => <Sidebar workspace={workspace} onNavigate={close} />}</MobileNavigation>
        <p><span>Physics and Circuits </span>Laboratory Management<span> System</span></p>
        <div className="admin-topbar-actions">{user.role === "headlab" && <Link href={`${adminBasePath}/notifications`} className="admin-icon-button" aria-label="Notifications"><AdminIcon name="bell" /></Link>}<span className="admin-topbar-separator" /><ProfileMenu profileHref={`${workspace.basePath}/profile`} displayName={user.displayName} /></div>
      </header>
      <div key={pathname} className="workspace-page-transition">{children}</div>
    </div>
  </div></DemoSessionMonitor>;
}
