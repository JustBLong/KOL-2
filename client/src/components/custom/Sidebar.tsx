import { NavLink, useLocation } from "react-router-dom";
import { Users, Megaphone, BarChart3, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

const sidebarItems = [
  { icon: Users, label: "达人管理", href: "/kols" },
  { icon: Megaphone, label: "合作管理", href: "/cooperations" },
  { icon: BarChart3, label: "数据分析", href: "/analytics" },
];

export function Sidebar() {
  const location = useLocation();

  const isActive = (href: string) => {
    return location.pathname === href || location.pathname.startsWith(`${href}/`);
  };

  return (
    <div className="flex h-screen w-64 flex-col border-r border-gray-100 bg-white/95 backdrop-blur-sm">
      <div className="flex h-16 items-center border-b border-gray-100 px-6">
        <span className="text-xl font-semibold text-[#333333]">达人营销系统</span>
      </div>
      <div className="flex-1 overflow-y-auto py-6">
        <nav className="space-y-1 px-3">
          {sidebarItems.map((item) => {
            const active = isActive(item.href);
            return (
              <NavLink
                key={item.href}
                to={item.href}
                className={cn(
                  "group relative flex items-center rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200",
                  active
                    ? "bg-[#f8f9fa] text-[#5E6AD2]"
                    : "text-[#666666] hover:bg-[#f8f9fa] hover:text-[#333333]"
                )}
              >
                {active && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[#5E6AD2] rounded-r-full" />
                )}
                <item.icon
                  className={cn(
                    "mr-3 h-5 w-5 flex-shrink-0 transition-colors",
                    active ? "text-[#5E6AD2]" : "text-[#999999] group-hover:text-[#666666]"
                  )}
                  strokeWidth={1.5}
                />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>
      <div className="border-t border-gray-100 p-4">
        <button className="flex w-full items-center rounded-lg px-4 py-3 text-sm font-medium text-[#666666] hover:bg-[#f8f9fa] hover:text-[#333333] transition-all duration-200">
          <LogOut className="mr-3 h-5 w-5 text-[#999999]" strokeWidth={1.5} />
          退出登录
        </button>
      </div>
    </div>
  );
}
