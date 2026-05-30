import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");
  
  const hashedPassword = await bcrypt.hash("123456", 10);
  
  // Create Superadmin
  const admin = await prisma.user.upsert({
    where: { email: "admin@djkala.com" },
    update: {},
    create: {
      name: "مدیر سایت",
      email: "admin@djkala.com",
      password: hashedPassword,
      role: "superadmin",
    }
  });

  // Create User
  const user = await prisma.user.upsert({
    where: { email: "user@djkala.com" },
    update: {},
    create: {
      name: "کاربر آزمایشی",
      email: "user@djkala.com",
      password: hashedPassword,
      role: "user",
    }
  });

  // Create Categories
  const catMobile = await prisma.category.upsert({
    where: { slug: "mobile" },
    update: {},
    create: { name: "موبایل", slug: "mobile", image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=300" }
  });
  
  const catLaptop = await prisma.category.upsert({
    where: { slug: "laptop" },
    update: {},
    create: { name: "لپ‌تاپ", slug: "laptop", image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=300" }
  });

  const catWatch = await prisma.category.upsert({
    where: { slug: "smartwatch" },
    update: {},
    create: { name: "ساعت هوشمند", slug: "smartwatch", image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=300" }
  });

  // Create Products
  const products = [
    {
      title: "گوشی موبایل اپل مدل iPhone 13",
      slug: "iphone-13",
      description: "آیفون ۱۳ با ظرفیت ۱۲۸ گیگابایت",
      price: 45000000,
      stock: 10,
      categoryId: catMobile.id,
      isIncredible: true,
      images: ["https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?q=80&w=600"]
    },
    {
      title: "گوشی موبایل سامسونگ Galaxy S23 Ultra",
      slug: "samsung-s23-ultra",
      description: "سامسونگ گلکسی اس ۲۳ اولترا ظرفیت ۲۵۶ گیگابایت",
      price: 52000000,
      discountPrice: 48000000,
      stock: 5,
      categoryId: catMobile.id,
      images: ["https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=600"]
    },
    {
      title: "لپ‌تاپ 13.3 اینچ اپل مدل MacBook Air M1",
      slug: "macbook-air-m1",
      description: "مک بوک ایر با پردازنده M1 جادویی",
      price: 40000000,
      stock: 15,
      categoryId: catLaptop.id,
      images: ["https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=600"]
    },
    {
      title: "ساعت هوشمند اپل واچ سری 8",
      slug: "apple-watch-8",
      description: "اپل واچ اندازه 45 میلی متر",
      price: 20000000,
      discountPrice: 18000000,
      stock: 8,
      categoryId: catWatch.id,
      isIncredible: true,
      images: ["https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?q=80&w=600"]
    }
  ];

  for (const p of products) {
    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (!existing) {
      await prisma.product.create({
        data: {
          title: p.title,
          slug: p.slug,
          description: p.description,
          price: p.price,
          discountPrice: p.discountPrice,
          stock: p.stock,
          categoryId: p.categoryId,
          isIncredible: p.isIncredible,
          images: { create: p.images.map((url) => ({ url })) }
        }
      });
    }
  }

  // Create Banners
  await prisma.banner.upsert({
    where: { id: "banner-1-demo" },
    update: {},
    create: {
      id: "banner-1-demo",
      title: "جشنواره بهاره",
      imageUrl: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=1200",
      position: "main"
    }
  });

  console.log("Seeding completed.");
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
