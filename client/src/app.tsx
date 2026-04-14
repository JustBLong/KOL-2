import { Route, Routes, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import NotFound from "./pages/NotFound/NotFound";
import KOLManagement from "./pages/KOLManagement/KOLManagement";
import CooperationManagement from "./pages/CooperationManagement/CooperationManagement";
import Analytics from "./pages/Analytics/Analytics";

const RoutesComponent = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/kols" replace />} />
        <Route path="kols" element={<KOLManagement />} />
        <Route path="cooperations" element={<CooperationManagement />} />
        <Route path="analytics" element={<Analytics />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default RoutesComponent;
