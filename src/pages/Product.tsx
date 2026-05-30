import Layout from "../components/ui/Layout";
import { useParams } from "react-router";
import useSWR from "swr";
import { fetcher, poster } from "../lib/api";
import { formatPrice } from "../lib/utils";
import { useAuthStore } from "../store/authStore";
import toast from "react-hot-toast";

export default function Product() {
  const { slug } = useParams();
  const { token, user } = useAuthStore();
  const { data: product, isLoading } = useSWR(`/products/${slug}`, fetcher);
  const { mutate: mutateCart } = useSWR(token ? "/cart" : null, (url) => fetcher(url, token));

  const addToCart = async () => {
    if (!token) {
      toast.error("لطفا ابتدا وارد سایت شوید");
      return;
    }
    try {
      await poster("/cart/items", { arg: { productId: product.id, quantity: 1 } }, token);
      toast.success("به سبد خرید اضافه شد");
      mutateCart();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (isLoading) return <Layout><div className="text-center py-20 text-gray-500">در حال بارگزاری...</div></Layout>;
  if (!product) return <Layout><div className="text-center py-20 text-red-500 font-bold">محصول یافت نشد</div></Layout>;

  return (
    <Layout>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-12 mb-12">
        <div className="text-sm text-gray-400 mb-6">
           دیجی‌کالا من / {product.category?.name} / <span className="text-gray-600">{product.title}</span>
        </div>
        <div className="flex flex-col md:flex-row gap-12">
          {/* Image */}
          <div className="w-full md:w-1/3 flex-shrink-0">
            <div className="aspect-square bg-gray-50 rounded-xl p-8 flex items-center justify-center border border-gray-100">
               <img src={product.images?.[0]?.url || "https://placehold.co/400"} className="max-w-full max-h-full mix-blend-multiply" />
            </div>
          </div>
          
          {/* Info */}
          <div className="w-full md:w-2/3 flex flex-col">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-relaxed mb-4">{product.title}</h1>
            
            <div className="flex items-center gap-4 border-b border-gray-200 pb-6 mb-6">
               <span className="text-sm font-medium text-gray-500">دسته‌بندی: {product.category?.name}</span>
               {product.stock > 0 ? (
                 <span className="text-sm text-green-600 font-bold bg-green-50 px-3 py-1 rounded">موجود در انبار</span>
               ) : (
                 <span className="text-sm text-red-500 font-bold bg-red-50 px-3 py-1 rounded">ناموجود</span>
               )}
            </div>

            <p className="text-sm text-gray-600 leading-loose flex-grow bg-gray-50 p-4 rounded-xl border border-gray-100 mb-6">
              {product.description}
            </p>

            {/* Action Box */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 flex flex-col md:flex-row justify-between items-center gap-6 mt-auto">
              <div className="flex flex-col gap-1">
                 {product.discountPrice && (
                    <div className="text-sm text-gray-400 line-through">
                      {formatPrice(product.price)}
                    </div>
                 )}
                 <div className="text-2xl font-black text-gray-900">
                   {formatPrice(product.discountPrice || product.price)}
                 </div>
              </div>
              <button
                onClick={addToCart}
                disabled={product.stock <= 0}
                className="bg-primary-500 hover:bg-primary-600 text-white font-bold text-lg px-8 py-3 rounded-xl disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors w-full md:w-auto shadow-md shadow-primary-500/20"
              >
                {product.stock > 0 ? "افزودن به سبد خرید" : "ناموجود"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
