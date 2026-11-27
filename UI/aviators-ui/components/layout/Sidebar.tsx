"use client";
import { ReactNode, useState } from "react";
import { useAppSelector } from "@/lib/store/hooks";
import Link from "next/link";
import { NavigationItem, sideNavigationConfig } from "@/config/navigation";

export default function Sidebar() {
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  const [isCollapsed, setIsCollapsed] = useState(false);

  const sideBarNavigation = sideNavigationConfig.filter(
    (item: NavigationItem) =>
      isAuthenticated && item.allowedRoles.includes(user?.role),
  );

  return (
    <aside
      className={`transition-all duration-300 ease-in-out border-r border-border bg-background flex flex-col  ${isCollapsed ? "w-16" : "w-64"}`}
    >
      <div className="p-4 border-b border-border flex justify-between items-center shrink-0">
        {!isCollapsed && (
          <span className="text-xs font-bold tracking-widest text-secondary-foreground uppercase">
            Aviators
          </span>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1 hover:bg-secondary rounded text-secondary-foreground cursor-pointer"
        >
          {isCollapsed ? "▶" : "◀"}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-6 scrollbar-hide">
        <div>
          {sideBarNavigation.map((barItem) => (
            <NavItem
              route={barItem.route}
              key={barItem.id}
              icon={barItem.icon}
              label={barItem.label}
              isCollapsed={isCollapsed}
              selectedCategoryId={null}
            />
          ))}
        </div>
      </nav>
    </aside>
  );
}

const NavItem = ({
  icon,
  label,
  route,
  isCollapsed,
}: {
  readonly icon: ReactNode;
  readonly label: string;
  readonly route: string;
  readonly isCollapsed: boolean;
  readonly selectedCategoryId: string | null;
}) => (
  <Link href={route}>
    <button className="cursor-pointer w-full flex items-center text-left py-2.5 px-1.5  p-2.5 text-sm text-secondary-foreground hover:text-foreground rounded-lg transition-colors">
      <div>{icon}</div>
      {!isCollapsed && (
        <span className="font-medium truncate ml-2.5 text-md">{label}</span>
      )}
    </button>
  </Link>
);
