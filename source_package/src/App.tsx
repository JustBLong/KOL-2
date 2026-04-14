import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Sidebar } from "@/components/Sidebar";
import Dashboard from "@/pages/Dashboard";
import KOLManagement from "@/pages/KOLManagement";
import ProductManagement from "@/pages/ProductManagement";
import ProductMatching from "@/pages/ProductMatching";
import CooperationManagement from "@/pages/CooperationManagement";
import Analytics from "@/pages/Analytics";

export default function App() {
  return (
    <Router>
      <div className="flex h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto p-6 sm:p-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/products" element={<ProductManagement />} />
              <Route path="/products/:id/match" element={<ProductMatching />} />
              <Route path="/kols" element={<KOLManagement />} />
              <Route path="/cooperations" element={<CooperationManagement />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/settings" element={<div className="text-2xl font-bold text-center mt-10">系统设置 (Coming Soon)</div>} />
              <Route path="*" element={<div className="text-center mt-20 text-gray-500">Page not found</div>} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}
