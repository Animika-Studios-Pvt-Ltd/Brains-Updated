import { Navigate } from "react-router-dom";

/** Redirect `/` to `/login` when hosted standalone. */
export default function RoleBasedHomeRedirect() {
  return <Navigate to="/login" replace />;
}
