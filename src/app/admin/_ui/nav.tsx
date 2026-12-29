"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
  BarChart3,
  BookOpen,
  CreditCard,
  Download,
  Flag,
  Gauge,
  GraduationCap,
  Languages,
  LayoutDashboard,
  Megaphone,
  MessageCircle,
  MessageSquareHeart,
  Type,
  Users,
  type LucideIcon,
} from "lucide-react";

const items: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: "/admin", label: "Overview", Icon: LayoutDashboard },
  { href: "/admin/analytics", label: "Analytics", Icon: BarChart3 },
  { href: "/admin/quick-talk", label: "Quick Talk", Icon: MessageCircle },
  { href: "/admin/dictionary", label: "Dictionary", Icon: BookOpen },
  { href: "/admin/lessons", label: "Lessons", Icon: GraduationCap },
  { href: "/admin/translations", label: "Fixed translations", Icon: Languages },
  { href: "/admin/texts", label: "UI text", Icon: Type },
  { href: "/admin/feedback", label: "Feedback", Icon: MessageSquareHeart },
  { href: "/admin/reports", label: "Reports", Icon: Flag },
  { href: "/admin/users", label: "Users & Premium", Icon: Users },
  { href: "/admin/notifications", label: "Notifications", Icon: Megaphone },
  { href: "/admin/payments", label: "Payments", Icon: CreditCard },
  { href: "/admin/waitlist", label: "Premium waitlist", Icon: Bell },
  { href: "/admin/activity", label: "Activity log", Icon: Activity },
  { href: "/admin/import", label: "Import content", Icon: Download },
  { href: "/admin/system", label: "System check", Icon: Gauge },
];

export function AdminNav() {
  const pathname = usePathname();
  const nav = useRef<HTMLElement>(null);
  // On a phone the menu is one long row: bring the open page's item into view.
  useEffect(() => {
    const item = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav.current && item) nav.current.scrollLeft = item.offsetLeft - (nav.current.clientWidth - item.offsetWidth) / 2;
  }, [pathname]);

  return (
    <nav ref={nav} aria-label="Admin" className="no-scrollbar relative flex gap-1 overflow-x-auto px-2 pb-3 md:flex-col md:overflow-visible">
      {items.map(({ href, label, Icon }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-[15px] font-medium whitespace-nowrap ${
              active ? "bg-accent-soft text-accent-text" : "text-muted hover:bg-surface-2 hover:text-foreground"
            }`}
          >
            <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
