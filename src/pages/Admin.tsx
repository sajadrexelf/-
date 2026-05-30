import { Link, Outlet, useNavigate } from "react-router";
import { useAuthStore } from "../store/authStore";
import { Package, ShoppingCart, Users, Image as ImageIcon, LayoutDashboard, LogOut } from "lucide-react";
import { useEffect } from "react";

export default function AdminLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && user.role !== "admin" && user.role !== "superadmin") {
      navigate("/");
    }
  }, [user]);

  if (!user) return <div className="p-10 text-center font-bold">در حال بارگزاری...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-l border-gray-200 shadow-sm flex flex-col hidden md:flex min-h-screen">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h1 className="text-primary-500 font-bold text-xl">پنل مدیریت سایت</h1>
        </div>
        <nav className="flex-grow p-4 flex flex-col gap-2">
          <Link to="/admin" className="flex items-center gap-2 p-3 text-sm font-bold text-gray-700 hover:bg-red-50 hover:text-primary-500 rounded-xl transition">
             <LayoutDashboard className="w-5 h-5" /> داشبورد
          </Link>
          <Link to="/admin/products" className="flex items-center gap-2 p-3 text-sm font-bold text-gray-700 hover:bg-red-50 hover:text-primary-500 rounded-xl transition">
             <Package className="w-5 h-5" /> محصولات
          </Link>
          <Link to="/admin/orders" className="flex items-center gap-2 p-3 text-sm font-bold text-gray-700 hover:bg-red-50 hover:text-primary-500 rounded-xl transition">
             <ShoppingCart className="w-5 h-5" /> سفارش‌ها
          </Link>
        </nav>
        <div className="p-4 border-t border-gray-100">
           <button onClick={() => { logout(); navigate("/"); }} className="flex items-center gap-2 text-sm font-bold text-red-500 w-full p-2 hover:bg-red-50 rounded-xl">
              <LogOut className="w-5 h-5" /> خروج
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-8">
         <Outlet />
      </main>
    </div>
  );
}

// Dummy Dashboard Component
export function AdminDashboard() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">داشبورد</h2>
      <div className="bg-primary-50 text-primary-500 p-6 rounded-2xl border border-primary-100 text-center shadow-sm">
        <h3 className="font-bold text-lg mb-2">به پنل مدیریت خوش آمدید</h3>
        <p className="text-sm font-medium">از منوی سمت راست برای مدیریت سایت استفاده کنید (این نسخه دمو است)</p>
      </div>
    </div>
  );
}
