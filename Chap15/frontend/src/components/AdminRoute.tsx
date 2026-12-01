import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAppSelector } from "../store/hooks.js";
import ProtectedRoute from "./ProtectedRoute.js";

interface AdminRouteProps {
  children: ReactNode;
}

// Extends ProtectedRoute: first require authentication, then require the
// ADMIN role. Non-admins are sent back to /posts.
function AdminRoute({ children }: AdminRouteProps) {
  const user = useAppSelector((state) => state.auth.user);

  return (
    <ProtectedRoute>
      {user?.role === "ADMIN" ? <>{children}</> : <Navigate to="/posts" replace />}
    </ProtectedRoute>
  );
}

export default AdminRoute;
