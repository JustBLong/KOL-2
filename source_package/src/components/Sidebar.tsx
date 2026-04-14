import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, Megaphone, BarChart3, Settings, LogOut, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

const sidebarItems = [
  { icon: LayoutDashboard, label: "仪表盘", href: "/" },
  { icon: ShoppingBag, label: "选品管理", href: "/products" },
  { icon: Users, label: "达人管理", href: "/kols" },
  { icon: Megaphone, label: "投放合作管理", href: "/cooperations" },
  { icon: BarChart3, label: "数据分析", href: "/analytics" },
  { icon: Settings, label: "系统设置", href: "/settings" },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <div className="flex h-screen w-64 flex-col border-r bg-white shadow-sm">
      <div className="flex h-16 items-center border-b px-6 bg-gradient-to-r from-blue-50 to-transparent">
        <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">达人营销系统</span>
      </div>
      <div className="flex-1 overflow-y-auto py-6">
        <nav className="space-y-2 px-3">
          {sidebarItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "group flex items-center rounded-lg px-4 py-3 text-sm font-medium transition-all duration-300",
                location.pathname === item.href
                  ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md"
                  : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
              )}
            >
              <item.icon
                className={cn(
                  "mr-3 h-5 w-5 flex-shrink-0",
                  location.pathname === item.href
                    ? "text-white"
                    : "text-gray-400 group-hover:text-gray-900"
                )}
              />
              {item.label}
              {location.pathname === item.href && (
                <div className="ml-auto h-2 w-2 rounded-full bg-white" />
              )}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t p-4">
        <button className="flex w-full items-center rounded-lg px-4 py-3 text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-all duration-300">
          <LogOut className="mr-3 h-5 w-5" />
          退出登录
        </button>
      </div>
    </div>
  );
}
