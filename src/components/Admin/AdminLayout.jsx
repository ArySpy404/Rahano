import AdminHeader from "./AdminHeader";
import AdminNavbar from "./AdminNavbar";
import AdminSidebar from "./AdminSidebar";

export default function AdminLayout() {
  return (
    <div className="admin-layout">
      <AdminNavbar />
      <AdminHeader />
      <AdminSidebar />
    </div>
  );
}
