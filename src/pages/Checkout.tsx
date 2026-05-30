import Layout from "../components/ui/Layout";
import useSWR from "swr";
import { fetcher, poster } from "../lib/api";
import { useAuthStore } from "../store/authStore";
import { useNavigate } from "react-router";
import { useState } from "react";
import toast from "react-hot-toast";
import { MapPin, CreditCard } from "lucide-react";

export default function Checkout() {
  const { token } = useAuthStore();
  const navigate = useNavigate();
  const { data: cart, mutate } = useSWR(token ? "/cart" : null, (url) => fetcher(url, token));
  
  const [address, setAddress] = useState("");

  const submitOrder = async () => {
    if (!address) return toast.error("لطفا آدرس را وارد کنید");
    try {
      await poster("/checkout", { arg: { addressText: address } }, token);
      toast.success("سفارش شما با موفقیت ثبت شد");
      mutate();
      navigate("/");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (!cart) return <Layout><div className="text-center py-20 font-bold">در حال بارگزاری...</div></Layout>;
  if (cart.items.length === 0) return <Layout><div className="text-center py-20 text-gray-500 font-bold">سبد خرید شما مساوی است با صفر.</div></Layout>;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-8">تسویه حساب و انتخاب آدرس</h1>
        
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
           <div className="flex items-center gap-2 mb-6 text-lg font-bold text-gray-800">
              <MapPin className="text-primary-500" /> آدرس تحویل سفارش
           </div>
           <textarea 
             className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 h-32 resize-none"
             placeholder="آدرس دقیق خود را اینجا بنویسید (شهر، خیابان، پلاک، واحد...)"
             value={address}
             onChange={e => setAddress(e.target.value)}
           ></textarea>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
           <div className="flex items-center gap-2 mb-6 text-lg font-bold text-gray-800">
              <CreditCard className="text-primary-500" /> روش پرداخت
           </div>
           <div className="flex items-center gap-4 border-2 border-primary-500 bg-red-50 p-4 rounded-xl cursor-not-allowed">
              <input type="radio" checked readOnly className="w-5 h-5 accent-primary-500" />
              <div className="font-bold text-primary-600">پرداخت اینترنتی (زرین‌پال / سامان) - درگاه دمو</div>
           </div>
        </div>

        <button 
           onClick={submitOrder}
           className="w-full bg-primary-500 hover:bg-primary-600 text-white font-bold py-4 rounded-xl text-lg transition shadow-md shadow-primary-500/20"
        >
          پرداخت و ثبت نهایی سفارش
        </button>
      </div>
    </Layout>
  );
}
