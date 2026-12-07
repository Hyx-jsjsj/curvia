import { Navigate, Outlet } from "react-router-dom";
import { useApp } from "@/context/useApp";

export default function RequireAuth() {
  const { account } = useApp();
  if (!account) return <Navigate to="/login" replace />;
  return <Outlet />;
}
