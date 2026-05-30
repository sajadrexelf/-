import Layout from "../components/ui/Layout";
import useSWR from "swr";
import { fetcher, poster } from "../lib/api";
import { formatPrice } from "../lib/utils";
import { useAuthStore } from "../store/authStore";
import { Link, useNavigate } from "react-router";
import { Trash2, Plus, Minus } from "lucide-react";
import toast from "react-hot-toast";

export default function Cart() {
  const { token } = useAuthStore();
  const navigate = useNavigate();
  const { data: cart, mutate } = useSWR(token ? "/cart" : null, (url) => fetcher(url, token));

  const updateQuantity = async (id: string, qty: number) => {
    try {
      await poster(`/cart/items/${id}`, { arg: { quantity: qty } }, token, "PATCH");
      mutate();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const removeItem = async (id: string) => {
    try {
      await poster(`/cart/items/${id}`, { arg: {} }, token, "DELETE");
      mutate();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (!token) return <Layout><div className="text-center py-20 text-gray-500 font-bold">برای مشاهده سبد خرید ابتدا <Link to="/auth" className="text-primary-500">وارد سایت</Link> شوید.</div></Layout>;
  if (!cart) return <Layout><div className="text-center py-20">در حال بارگزاری...</div></Layout>;

  const total = cart.items.reduce((sum: number, it: any) => sum + (it.product.discountPrice || it.product.price) * it.quantity, 0);

  return (
    <Layout>
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Cart Items */}
        <div className="w-full lg:w-2/3 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
           <div className="flex justify-between items-center mb-6 pb-2 border-b border-gray-100">
             <h1 className="text-xl font-bold text-gray-800">سبد خرید شما</h1>
             <span className="text-sm font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">{cart.items.length} کالا</span>
           </div>
           
           {cart.items.length === 0 ? (
             <div className="py-20 text-center text-gray-500 font-bold text-lg">سبد خرید شما خالی است!</div>
           ) : (
             <div className="flex flex-col gap-6">
               {cart.items.map((it: any) => (
                 <div key={it.id} className="flex gap-6 border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                   <Link to={`/product/${it.product.slug}`} className="w-32 h-32 flex-shrink-0 bg-gray-50 p-2 rounded-xl border border-gray-200 flex items-center justify-center">
                     <img src={it.product.images[0]?.url} className="max-w-full max-h-full mix-blend-multiply" />
                   </Link>
                   <div className="flex flex-col w-full">
                     <Link to={`/product/${it.product.slug}`} className="font-semibold text-gray-800 hover:text-primary-500 line-clamp-2 md:text-lg mb-2">{it.product.title}</Link>
                     <div className="text-primary-500 font-bold mt-auto mb-4 text-left px-2">
                       {formatPrice(it.product.discountPrice || it.product.price)}
                     </div>
                     <div className="flex items-center justify-between mt-auto bg-gray-50 p-2 rounded-lg border border-gray-200">
                       <div className="flex items-center gap-4 bg-white border border-gray-200 px-3 py-1 rounded-lg">
                          <button onClick={() => updateQuantity(it.id, it.quantity + 1)} className="text-primary-500 hover:text-primary-600"><Plus className="w-5 h-5"/></button>
                          <span className="font-bold text-gray-700 select-none">{it.quantity}</span>
                          <button onClick={() => updateQuantity(it.id, it.quantity - 1)} className="text-primary-500 hover:text-primary-600"><Minus className="w-5 h-5"/></button>
                       </div>
                       <button onClick={() => removeItem(it.id)} className="flex items-center gap-1 text-xs font-bold text-red-500 hover:bg-red-50 px-3 py-2 rounded-lg transition">
                         <Trash2 className="w-4 h-4" /> حذف
                       </button>
                     </div>
                   </div>
                 </div>
               ))}
             </div>
           )}
        </div>

        {/* Checkout Summary */}
        <div className="w-full lg:w-1/3">
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-24">
              <h2 className="text-lg font-bold text-gray-800 mb-6 pb-2 border-b border-gray-100">خلاصه سفارش</h2>
              <div className="flex justify-between items-center mb-4 text-sm text-gray-600">
                <span>قیمت کالاها ({cart.items.length})</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between items-center mb-6 text-sm text-gray-600">
                <span>هزینه ارسال</span>
                <span>وابسته به آدرس</span>
              </div>
              <hr className="mb-4 border-gray-100" />
              <div className="flex justify-between items-center mb-8">
                <span className="font-bold text-gray-800 text-lg">جمع کل</span>
                <span className="font-black text-xl text-primary-500">{formatPrice(total)}</span>
              </div>
              <button 
                disabled={cart.items.length === 0}
                onClick={() => navigate("/checkout")}
                className="w-full bg-primary-500 hover:bg-primary-600 text-white font-bold py-3 rounded-xl transition shadow-md shadow-primary-500/20 disabled:bg-gray-400 disabled:shadow-none"
              >
                تایید و تکمیل سفارش
              </button>
           </div>
        </div>
      </div>
    </Layout>
  );
}
