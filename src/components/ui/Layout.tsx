import { Link } from "react-router";
import { Search, ShoppingCart, User, Menu, LogOut, Package, Loader2 } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useCartStore } from "../../store/cartStore";
import useSWR from "swr";
import { fetcher } from "../../lib/api";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, token, logout } = useAuthStore();
  const setIsCartOpen = useCartStore(s => s.setIsOpen);

  const { data: cart } = useSWR(token ? "/cart" : null, (url) => fetcher(url, token));
  
  const cartItemsCount = cart?.items?.reduce((acc: number, item: any) => acc + item.quantity, 0) || 0;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top Banner */}
      <div className="bg-yellow-400 text-yellow-900 text-center py-2 text-sm font-medium">
        ارسال رایگان برای سفارش‌های بالای ۱ میلیون تومان! 🚀
      </div>

      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-6">
              <Link to="/" className="text-primary-500 font-bold text-2xl tracking-tighter">
                دیجی‌کالا من
              </Link>
              
              <div className="hidden md:flex relative w-96">
                <input
                  type="text"
                  placeholder="جستجو..."
                  className="w-full bg-gray-100 rounded-lg py-2 pr-10 pl-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
                <Search className="absolute right-3 top-2.5 text-gray-400 w-5 h-5" />
              </div>
            </div>

            <div className="flex items-center gap-4">
              {user ? (
                <div className="flex items-center gap-4 border border-gray-200 p-2 rounded-lg">
                  <User className="w-5 h-5 text-gray-600" />
                  <span className="text-sm font-medium hidden md:block">{user.name}</span>
                  {(user.role === 'admin' || user.role === 'superadmin') && (
                     <Link to="/admin" className="text-xs bg-gray-100 px-2 py-1 rounded">پنل ادمین</Link>
                  )}
                  <button onClick={logout} className="text-red-500 hover:text-red-600">
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <Link
                  to="/auth"
                  className="flex items-center gap-2 border border-gray-200 px-4 py-2 rounded-lg hover:bg-gray-50 transition"
                >
                  <LogOut className="w-5 h-5 text-gray-600 rotate-180" />
                  <span className="text-sm font-medium font-bold text-gray-700">ورود | ثبت‌نام</span>
                </Link>
              )}

              <span className="w-px h-6 bg-gray-300"></span>

              <Link to="/cart" className="relative p-2 text-gray-700 hover:text-primary-500 transition">
                <ShoppingCart className="w-6 h-6" />
                {cartItemsCount > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-primary-500 rounded-full">
                    {cartItemsCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <nav className="flex space-x-6 space-x-reverse text-sm text-gray-600 font-medium overflow-x-auto pb-1 scrollbar-hide">
              <Link to="/" className="flex items-center gap-2 hover:text-primary-500">
                <Menu className="w-4 h-4" /> دسته‌بندی کالاها
              </Link>
              <Link to="/products?isIncredible=true" className="hover:text-primary-500 flex items-center gap-1 group">
                <span className="text-primary-500 group-hover:animate-pulse">٪</span> شگفت‌انگیزها
              </Link>
              <Link to="/products" className="hover:text-primary-500">پرفروش‌ترین‌ها</Link>
              <Link to="/products" className="hover:text-primary-500">تخفیف‌ها و پیشنهادها</Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-12 mt-12">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between text-gray-600">
           <div>
             <h2 className="text-2xl font-bold text-primary-500 mb-4">دیجی‌کالا من</h2>
             <p className="text-sm">تلفن پشتیبانی: ۱۲۳۴۵۶۷۸-۰۲۱ | ۷ روز هفته، ۲۴ ساعته پاسخگوی شما هستیم.</p>
           </div>
           <div className="mt-6 md:mt-0">
             <div className="flex gap-4">
                <div className="bg-gray-100 p-3 rounded-lg"><Package className="w-6 h-6 text-gray-400" /></div>
             </div>
           </div>
         </div>
      </footer>
    </div>
  );
}
