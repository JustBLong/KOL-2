import { Outlet } from "react-router-dom";
import { Sidebar } from "./custom/Sidebar";

const Layout = () => {
  return (
    <div className="flex h-screen bg-[#f8f9fa]">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-6 sm:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
