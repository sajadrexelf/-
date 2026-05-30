import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();
const api = express.Router();
const SECRET = process.env.JWT_SECRET || "supersecret_jwt_key_for_djkala";

// --- MIDDLEWARES ---
const authMiddleware = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "عدم دسترسی" });
  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "توکن نامعتبر است" });
  }
};

const adminMiddleware = (req: any, res: any, next: any) => {
  if (!req.user || (req.user.role !== "admin" && req.user.role !== "superadmin")) {
    return res.status(403).json({ error: "شما دسترسی ادمین ندارید" });
  }
  next();
};

// --- AUTH ROUTES ---
api.post("/auth/register", async (req, res) => {
  const { name, email, password } = req.body;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(400).json({ error: "ایمیل تکراری است" });
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword },
  });
  const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, SECRET, { expiresIn: "7d" });
  res.json({ token, user: { id: user.id, name, email, role: user.role } });
});

api.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(400).json({ error: "کاربر یافت نشد" });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).json({ error: "رمز عبور اشتباه است" });
  const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, SECRET, { expiresIn: "7d" });
  res.json({ token, user: { id: user.id, name: user.name, email, role: user.role } });
});

api.get("/auth/me", authMiddleware, async (req: any, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) return res.status(404).json({ error: "کاربر یافت نشد" });
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// --- PUBLIC ROUTES ---
api.get("/products", async (req, res) => {
  const { search, category, sort } = req.query;
  const where: any = {};
  if (search) where.title = { contains: String(search) };
  if (category) where.categoryId = String(category);
  
  let orderBy: any = { createdAt: "desc" };
  if (sort === "price_asc") orderBy = { price: "asc" };
  if (sort === "price_desc") orderBy = { price: "desc" };

  const products = await prisma.product.findMany({
    where,
    orderBy,
    include: { images: true, category: true },
  });
  res.json(products);
});

api.get("/products/incredible", async (req, res) => {
  const products = await prisma.product.findMany({
    where: { isIncredible: true },
    include: { images: true },
  });
  res.json(products);
});

api.get("/products/:slug", async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { slug: req.params.slug },
    include: { images: true, category: true, reviews: { include: { user: { select: { name: true } } } } },
  });
  product ? res.json(product) : res.status(404).json({ error: "محصول یافت نشد" });
});

api.get("/categories", async (req, res) => {
  const categories = await prisma.category.findMany();
  res.json(categories);
});

api.get("/banners", async (req, res) => {
  const banners = await prisma.banner.findMany({ where: { isActive: true } });
  res.json(banners);
});

// --- CART ROUTES ---
api.get("/cart", authMiddleware, async (req: any, res) => {
  let cart = await prisma.cart.findUnique({
    where: { userId: req.user.id },
    include: { items: { include: { product: { include: { images: true } } } } },
  });
  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId: req.user.id },
      include: { items: { include: { product: { include: { images: true } } } } }
    });
  }
  res.json(cart);
});

api.post("/cart/items", authMiddleware, async (req: any, res) => {
  const { productId, quantity } = req.body;
  let cart = await prisma.cart.findUnique({ where: { userId: req.user.id } });
  if (!cart) cart = await prisma.cart.create({ data: { userId: req.user.id } });
  
  let existingItem = await prisma.cartItem.findFirst({
    where: { cartId: cart.id, productId },
  });
  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + quantity },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId, quantity },
    });
  }
  res.json({ success: true });
});

api.patch("/cart/items/:id", authMiddleware, async (req: any, res) => {
  const { quantity } = req.body;
  if (quantity < 1) {
    await prisma.cartItem.delete({ where: { id: req.params.id } });
  } else {
    await prisma.cartItem.update({
      where: { id: req.params.id },
      data: { quantity },
    });
  }
  res.json({ success: true });
});

api.delete("/cart/items/:id", authMiddleware, async (req: any, res) => {
  await prisma.cartItem.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

// --- CHECKOUT & ORDERS ---
api.post("/checkout", authMiddleware, async (req: any, res) => {
  const cart = await prisma.cart.findUnique({
    where: { userId: req.user.id },
    include: { items: { include: { product: true } } },
  });
  if (!cart || cart.items.length === 0) return res.status(400).json({ error: "سبد خرید خالی است" });
  
  const totalAmount = cart.items.reduce((sum, it) => sum + (it.product.discountPrice || it.product.price) * it.quantity, 0);
  
  const order = await prisma.order.create({
    data: {
      userId: req.user.id,
      totalAmount,
      addressText: req.body.addressText || "آدرس پیش‌فرض",
      items: {
        create: cart.items.map(it => ({
          productId: it.productId,
          quantity: it.quantity,
          price: it.product.discountPrice || it.product.price
        }))
      }
    }
  });
  
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  res.json({ success: true, order });
});

api.get("/orders", authMiddleware, async (req: any, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user.id },
    include: { items: { include: { product: { include: { images: true } } } } },
    orderBy: { createdAt: "desc" }
  });
  res.json(orders);
});

// --- ADMIN ROUTES ---
api.get("/admin/dashboard", authMiddleware, adminMiddleware, async (req, res) => {
  const usersCount = await prisma.user.count();
  const ordersCount = await prisma.order.count();
  const productsCount = await prisma.product.count();
  res.json({ usersCount, ordersCount, productsCount });
});

api.get("/admin/products", authMiddleware, adminMiddleware, async (req, res) => {
  const products = await prisma.product.findMany({ include: { category: true } });
  res.json(products);
});

api.post("/admin/products", authMiddleware, adminMiddleware, async (req, res) => {
  const { title, slug, description, price, discountPrice, stock, categoryId, images } = req.body;
  const product = await prisma.product.create({
    data: {
      title, slug, description, price: Number(price), discountPrice: discountPrice ? Number(discountPrice) : null,
      stock: Number(stock), categoryId,
      images: { create: images?.map((url: string) => ({ url })) || [] }
    }
  });
  res.json(product);
});

api.get("/admin/orders", authMiddleware, adminMiddleware, async (req, res) => {
  const orders = await prisma.order.findMany({
    include: { user: true, items: { include: { product: true } } },
    orderBy: { createdAt: "desc" }
  });
  res.json(orders);
});

api.patch("/admin/orders/:id/status", authMiddleware, adminMiddleware, async (req, res) => {
  const order = await prisma.order.update({
    where: { id: req.params.id },
    data: { status: req.body.status }
  });
  res.json(order);
});

export default api;
