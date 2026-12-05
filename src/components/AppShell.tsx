"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BookOpen, BrainCircuit, CalendarDays, ChartNoAxesCombined, Compass, FlaskConical, Headphones, LayoutDashboard, MoonStar, Settings2, ShieldCheck } from "lucide-react";
import type { ReactNode, HTMLAttributes } from "react";

const navigation = [
  { href: "/dashboard", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/diary", label: "Nhật ký giấc ngủ", icon: CalendarDays },
  { href: "/assessments", label: "Bảng kiểm & đánh giá", icon: Activity },
  { href: "/lab", label: "Phòng Lab Sinh lý", icon: FlaskConical },
  { href: "/sound", label: "Customize Your Sound", icon: Headphones },
  { href: "/virtual", label: "Khu vườn & Phòng 3D", icon: Compass },
  { href: "/cbti", label: "CBT & CBT-I Studio", icon: BrainCircuit },
  { href: "/report", label: "Sleep Profile", icon: ChartNoAxesCombined },
  { href: "/library", label: "Thư viện kiến thức", icon: BookOpen },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="app-frame">
      <aside className="sidebar">
        <Link href="/" className="brand-lockup">
          <span className="brand-mark"><MoonStar size={21} /></span>
          <span><strong>BiWave</strong><small>SLEEP SCIENCE TOOLKIT</small></span>
        </Link>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Điều hướng chính">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
            return <Link key={href} href={href} className={`nav-link ${active ? "active" : ""}`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span>{active && <span className="nav-indicator" />}</Link>;
          })}
        </nav>
        <div className="sidebar-spacer" />
        <div className="privacy-card">
          <ShieldCheck size={18} />
          <div><strong>Dữ liệu trên thiết bị</strong><p>Lưu cục bộ an toàn trên trình duyệt.</p></div>
        </div>
        <Link href="/settings" className={`nav-link settings-link ${pathname === "/settings" ? "active" : ""}`}><Settings2 size={18} /><span>Cài đặt &amp; dữ liệu</span></Link>
        <div className="sidebar-footer"><span className="status-dot" /> BiWave · Local-first Sleep Toolkit</div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>BiWave</span><span className="breadcrumb-slash">/</span><strong>{navigation.find((item) => pathname.startsWith(item.href))?.label ?? "Workspace"}</strong></div>
          <div className="topbar-right"><span className="topbar-chip"><span className="status-dot" /> Offline-ready</span><span className="avatar">B</span></div>
        </header>
        <div className="page-content">{children}</div>
        <footer className="app-footer"><span>BiWave Sleep Science &amp; Relaxation Toolkit</span><span>Đo lường sinh lý · Âm thanh 3D · CBT &amp; CBT-I</span></footer>
      </main>
    </div>
  );
}

export function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow ?? "BiWave"}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action && <div className="heading-action">{action}</div>}</div>;
}

export function Card({ children, className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <section className={`card ${className}`} {...props}>{children}</section>;
}
