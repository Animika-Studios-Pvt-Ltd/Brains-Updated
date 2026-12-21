import { useEffect } from "react";

/** `/` in the appointment app should land on the hospital homepage. */
export default function RoleBasedHomeRedirect() {
  useEffect(() => {
    window.location.replace("/");
  }, []);

  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#134e97] border-t-transparent" />
    </div>
  );
}
