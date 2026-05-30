import Layout from "../components/ui/Layout";
import useSWR from "swr";
import { fetcher } from "../lib/api";
import { Link, useSearchParams } from "react-router";
import { formatPrice } from "../lib/utils";

export default function Products() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "";
  const search = searchParams.get("search") || "";
  const isIncredible = searchParams.get("isIncredible") === "true";

  const qs = new URLSearchParams();
  if (category) qs.set("category", category);
  if (sort) qs.set("sort", sort);
  if (search) qs.set("search", search);

  const endpoint = isIncredible ? "/products/incredible" : `/products?${qs.toString()}`;
  const { data: products, isLoading } = useSWR(endpoint, fetcher);

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6 border-b border-gray-200 pb-4">
         <h1 className="text-xl md:text-2xl font-bold text-gray-800">
           {isIncredible ? "شگفت‌انگیزها" : category ? "لیست محصولات دسته انتخاب شده" : "همه محصولات"}
         </h1>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
         <div className="w-full md:w-1/4 hidden md:block">
            {/* Sidebar Filters */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-24">
               <h2 className="font-bold text-lg mb-4 text-gray-800 border-b border-gray-100 pb-2">فیلترها</h2>
               <div className="mb-4">
                  <label className="text-sm font-medium text-gray-600 mb-2 block">مرتب‌سازی بر اساس:</label>
                  <select 
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm bg-gray-50 focus:ring-2 focus:ring-primary-500 outline-none"
                    onChange={(e) => window.location.href = `/products?sort=${e.target.value}`}
                    defaultValue={sort}
                  >
                     <option value="">جدیدترین</option>
                     <option value="price_asc">ارزان‌ترین</option>
                     <option value="price_desc">گران‌ترین</option>
                  </select>
               </div>
            </div>
         </div>

         <div className="w-full md:w-3/4">
           {isLoading ? (
             <div className="text-center py-20">در حال بارگزاری...</div>
           ) : products?.length === 0 ? (
             <div className="text-center py-20 font-bold text-gray-500 bg-white rounded-2xl mx-auto shadow-sm border border-gray-100">محصولی یافت نشد!</div>
           ) : (
             <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {products?.map((product: any) => (
                   <Link to={`/product/${product.slug}`} key={product.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition group overflow-hidden relative">
                      <div className="h-40 w-full mb-3 p-4 flex items-center justify-center">
                        <img src={product.images[0]?.url || "https://placehold.co/200"} className="max-h-full group-hover:scale-105 transition-transform duration-300" />
                      </div>
                      <h3 className="text-xs md:text-sm font-semibold text-gray-700 leading-6 line-clamp-2 h-12 mb-2">{product.title}</h3>
                      <div className="flex justify-end text-sm md:text-base font-bold text-gray-900 mt-2">
                         {formatPrice(product.discountPrice || product.price)}
                      </div>
                   </Link>
                ))}
             </div>
           )}
         </div>
      </div>
    </Layout>
  );
}
