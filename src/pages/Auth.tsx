import { useState } from "react";
import { useAuthStore } from "../store/authStore";
import { useNavigate } from "react-router";
import { poster } from "../lib/api";
import toast from "react-hot-toast";
import { Box } from "lucide-react";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      const payload = isLogin ? { email, password } : { name, email, password };
      const res = await poster(endpoint, { arg: payload });
      setAuth(res.user, res.token);
      toast.success(isLogin ? "با موفقیت وارد شدید" : "ثبت‌نام با موفقیت انجام شد");
      navigate("/");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
       <div className="w-full max-w-sm bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
         <div className="flex flex-col items-center mb-8">
            <h1 className="text-3xl font-black text-primary-500 mb-2">دیجی‌کالا من</h1>
            <p className="text-gray-500 text-sm font-medium">{isLogin ? "ورود به حساب کاربری" : "ثبت‌نام در سایت"}</p>
         </div>

         <form onSubmit={handleSubmit} className="flex flex-col gap-4">
           {!isLogin && (
             <div>
               <label className="block text-sm font-bold text-gray-700 mb-1">نام و نام خانوادگی</label>
               <input 
                 autoFocus
                 required
                 value={name}
                 onChange={e => setName(e.target.value)}
                 className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:ring-2 focus:ring-primary-500 focus:outline-none" 
                 placeholder="مثلا: علی محمدی..." 
                />
             </div>
           )}
           <div>
             <label className="block text-sm font-bold text-gray-700 mb-1">ایمیل</label>
             <input 
               type="email"
               required
               value={email}
               onChange={e => setEmail(e.target.value)}
               className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:ring-2 focus:ring-primary-500 focus:outline-none text-left" dir="ltr"
               placeholder="email@example.com" 
              />
           </div>
           <div>
             <label className="block text-sm font-bold text-gray-700 mb-1">رمز عبور</label>
             <input 
               type="password"
               required
               value={password}
               onChange={e => setPassword(e.target.value)}
               className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:ring-2 focus:ring-primary-500 focus:outline-none text-left" dir="ltr"
               placeholder="******" 
              />
           </div>
           <button type="submit" className="w-full bg-primary-500 text-white font-bold py-3 rounded-xl mt-2 hover:bg-primary-600 transition shadow-md shadow-primary-500/20">
             {isLogin ? "ورود" : "ثبت‌نام"}
           </button>
         </form>
         
         <div className="mt-8 text-center text-sm font-medium text-gray-600">
           {isLogin ? "حساب کاربری ندارید؟ " : "قبلا ثبت‌نام کرده‌اید؟ "}
           <button onClick={() => setIsLogin(!isLogin)} className="text-primary-500 font-bold hover:underline">
             {isLogin ? "ثبت‌نام کنید" : "وارد شوید"}
           </button>
         </div>
       </div>
    </div>
  );
}
