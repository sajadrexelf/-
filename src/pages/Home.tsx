import Layout from "../components/ui/Layout";
import useSWR from "swr";
import { fetcher } from "../lib/api";
import { Link } from "react-router";
import { formatPrice } from "../lib/utils";
import { ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { useState, useEffect } from "react";

function Countdown({ until }: { until?: Date }) {
  const [timeLeft, setTimeLeft] = useState(12 * 60 * 60); // 12h default mock
  
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const h = Math.floor(timeLeft / 3600);
  const m = Math.floor((timeLeft % 3600) / 60);
  const s = timeLeft % 60;

  return (
    <div className="flex items-center gap-1 text-red-500 font-mono text-lg" dir="ltr">
      <span>{h.toString().padStart(2, '0')}</span>:
      <span>{m.toString().padStart(2, '0')}</span>:
      <span>{s.toString().padStart(2, '0')}</span>
    </div>
  );
}

export default function Home() {
  const { data: banners } = useSWR("/banners", fetcher);
  const { data: categories } = useSWR("/categories", fetcher);
  const { data: incredible } = useSWR("/products/incredible", fetcher);
  const { data: latest } = useSWR("/products?sort=createdAt_desc", fetcher);

  const mainBanner = banners?.find((b: any) => b.position === "main");

  return (
    <Layout>
      {/* Hero Banner */}
      {mainBanner && (
        <div className="w-full rounded-2xl overflow-hidden mb-8 h-[250px] md:h-[400px]">
          <img src={mainBanner.imageUrl} alt={mainBanner.title} className="w-full h-full object-cover" />
        </div>
      )}

      {/* Categories */}
      <h2 className="text-xl font-bold text-center mb-6 text-gray-800">دسته‌بندی‌های دیجی‌کالا من</h2>
      <div className="grid grid-cols-3 md:grid-cols-6 gap-4 mb-12">
        {categories?.map((cat: any) => (
          <Link to={`/products?category=${cat.id}`} key={cat.id} className="flex flex-col items-center gap-2 group">
            <div className="w-20 h-20 md:w-32 md:h-32 rounded-full overflow-hidden bg-white border-2 border-transparent group-hover:border-primary-500 transition shadow-sm p-4">
               <img src={cat.image} className="w-full h-full object-contain" />
            </div>
            <span className="text-xs md:text-sm font-medium text-gray-700">{cat.name}</span>
          </Link>
        ))}
      </div>

      {/* Incredible Offers */}
      {incredible && incredible.length > 0 && (
        <div className="bg-primary-500 rounded-2xl p-6 mb-12 flex flex-col md:flex-row gap-6 items-center">
          <div className="flex flex-col items-center text-white shrink-0 md:w-48 text-center pt-4">
             <div className="text-4xl font-black mb-4">شگفت‌انگیز</div>
             <Countdown />
             <Link to="/products?isIncredible=true" className="mt-6 flex items-center text-sm font-bold opacity-90 hover:opacity-100 transition">
               مشاهده همه <ChevronRight className="w-4 h-4" />
             </Link>
          </div>
          <div className="flex overflow-x-auto gap-4 pb-4 w-full scrollbar-hide">
            {incredible.map((product: any) => (
              <Link to={`/product/${product.slug}`} key={product.id} 
                className="bg-white rounded-xl p-3 shrink-0 w-48 shadow-sm flex flex-col hover:shadow-md transition">
                <div className="h-40 w-full mb-2 bg-gray-50 rounded-lg p-2 flex items-center justify-center">
                  <img src={product.images[0]?.url || "https://placehold.co/200"} className="max-h-full max-w-full object-contain mix-blend-multiply" />
                </div>
                <h3 className="text-xs font-semibold text-gray-800 line-clamp-2 mb-2 leading-loose">{product.title}</h3>
                <div className="mt-auto flex justify-between items-center text-sm">
                   <div className="text-primary-500 font-bold">{formatPrice(product.discountPrice || product.price)}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Latest Products */}
      <div className="mb-12">
         <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg md:text-xl font-bold bg-white px-4 py-2 rounded-xl text-gray-800 shadow-sm border border-gray-100">جدیدترین محصولات</h2>
            <Link to="/products" className="text-primary-500 font-bold text-sm">مشاهده همه</Link>
         </div>
         <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {latest?.slice(0, 10).map((product: any) => (
               <Link to={`/product/${product.slug}`} key={product.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition group overflow-hidden relative">
                  <div className="h-40 w-full mb-3 p-4 flex items-center justify-center">
                    <img src={product.images[0]?.url || "https://placehold.co/200"} className="max-h-full group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  <h3 className="text-xs md:text-sm font-semibold text-gray-700 leading-6 line-clamp-2 h-12 mb-2">{product.title}</h3>
                  <div className="flex justify-end text-sm md:text-base font-bold text-gray-900 mt-2">
                     {formatPrice(product.price)}
                  </div>
               </Link>
            ))}
         </div>
      </div>
    </Layout>
  );
}
