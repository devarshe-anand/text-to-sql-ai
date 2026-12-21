import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.ts';

// ---------- Safety guard: this script WIPES the tables ----------
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is not set');
const dbName = new URL(databaseUrl).pathname.slice(1);
if (process.env.NODE_ENV === 'production' || dbName !== 'text_to_sql_db') {
  throw new Error(`Refusing to seed: NODE_ENV=${process.env.NODE_ENV}, database=${dbName}`);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

// ---------- Deterministic "random" numbers (same seed = same data) ----------
function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(42);
const randInt = (min, max) => min + Math.floor(rand() * (max - min + 1));

// ---------- Helpers ----------
const ANCHOR = new Date('2026-12-15T12:00:00Z'); // fixed date, so dates never drift
const DAY_MS = 24 * 60 * 60 * 1000;
const daysBefore = (days) => new Date(ANCHOR.getTime() - days * DAY_MS);
const money = (cents) => (cents / 100).toFixed(2); // exact "12.99" strings for NUMERIC

function pickDistinct(list, count) {
  const pool = [...list];
  const picked = [];
  for (let i = 0; i < count; i++) {
    picked.push(pool.splice(randInt(0, pool.length - 1), 1)[0]);
  }
  return picked;
}

function pickStatus(daysAgo) {
  const r = rand();
  if (daysAgo > 30) return r < 0.85 ? 'delivered' : 'cancelled';
  if (daysAgo > 7) return r < 0.5 ? 'delivered' : r < 0.8 ? 'shipped' : r < 0.9 ? 'paid' : 'cancelled';
  return r < 0.4 ? 'pending' : r < 0.8 ? 'paid' : 'shipped';
}

// ---------- Source data (all fake) ----------
const FAKE_HASH = 'FAKE_HASH_NOT_A_REAL_PASSWORD';

const catalog = [
  { name: 'Electronics', description: 'Gadgets and accessories', products: [
    ['Wireless Mouse', 24.99], ['Mechanical Keyboard', 89.0], ['USB-C Hub', 39.5],
    ['Bluetooth Speaker', 59.99], ['Noise-Cancelling Headphones', 149.0] ] },
  { name: 'Books', description: 'Technical books and novels', products: [
    ['JavaScript Handbook', 34.0], ['Database Design Guide', 42.5], ['Algorithms Illustrated', 38.99],
    ['Cloud Computing Basics', 29.0], ['Mystery Novel Collection', 21.5] ] },
  { name: 'Clothing', description: null, products: [
    ['Cotton T-Shirt', 14.99], ['Denim Jeans', 49.9], ['Hooded Sweatshirt', 44.0],
    ['Running Shoes', 79.99], ['Winter Jacket', 120.0] ] },
  { name: 'Home & Kitchen', description: 'Everyday home essentials', products: [
    ['Stainless Steel Bottle', 18.5], ['Non-Stick Frying Pan', 27.99], ['Ceramic Dinner Set', 64.0],
    ['Electric Kettle', 32.0], ['Cotton Bed Sheet Set', 41.99] ] },
  { name: 'Sports', description: 'Fitness and outdoor gear', products: [
    ['Yoga Mat', 22.0], ['Dumbbell Set', 55.0], ['Football', 19.99],
    ['Badminton Racket', 35.5], ['Skipping Rope', 8.99] ] },
  { name: 'Toys & Games', description: null, products: [
    ['Jigsaw Puzzle', 16.99], ['Building Blocks Set', 29.99], ['Chess Board', 21.0],
    ['Remote Control Car', 38.0], ['Card Game Pack', 9.99] ] },
  { name: 'Beauty & Care', description: 'Personal care products', products: [
    ['Face Wash', 7.99], ['Moisturizer', 15.49], ['Shampoo', 11.99],
    ['Sunscreen Lotion', 13.99], ['Hair Dryer', 36.0] ] },
  { name: 'Stationery', description: 'Office and school supplies', products: [
    ['Notebook Pack', 12.0], ['Gel Pen Set', 6.5], ['Desk Organizer', 17.99],
    ['Highlighter Set', 5.99], ['Scientific Calculator', 24.0] ] },
];

const userNames = [
  'Aarav Sharma', 'Priya Patel', 'Rohan Mehta', 'Sneha Kulkarni', 'Vikram Singh',
  'Ananya Iyer', 'Karan Joshi', 'Neha Deshmukh', 'Arjun Reddy', 'Meera Nair',
  'Rahul Verma', 'Isha Gupta', 'Siddharth Rao', 'Pooja Shah', 'Aditya Kapoor',
  'Divya Menon', 'Manish Yadav', 'Kavya Pillai', 'Tarun Bansal', 'Riya Chopra',
];

const ORDER_COUNT = 64;
const ORDERING_USERS = 16;                        // last 4 users never order
const NEVER_ORDERED = new Set([7, 19, 27, 33, 38]); // product positions that never sell

// Flatten the catalog into one list of product specs
const specs = catalog
  .flatMap((cat) =>
    cat.products.map(([name, price]) => ({
      name,
      categoryName: cat.name,
      cents: Math.round(price * 100),
    })),
  )
  .map((spec, i) => ({
    ...spec,
    index: i,
    stock: i % 11 === 0 ? 0 : randInt(5, 150),
    hasPriceChange: i % 4 === 1,                  // price rose later; old orders keep the old price
    oldCents: Math.round(spec.cents * 0.9),
  }));

// ---------- The seed ----------
async function seed() {
  await prisma.$transaction(
    async (tx) => {
      // 1. Wipe everything and reset id counters
      await tx.$executeRaw`TRUNCATE TABLE order_items, orders, products, categories, users RESTART IDENTITY CASCADE`;

      // 2. Categories
      await tx.category.createMany({
        data: catalog.map((c) => ({ name: c.name, description: c.description })),
      });
      const categories = await tx.category.findMany();
      const categoryIdByName = new Map(categories.map((c) => [c.name, c.id]));

      // 3. Products
      await tx.product.createMany({
        data: specs.map((s) => ({
          name: s.name,
          price: money(s.cents),
          stock: s.stock,
          categoryId: categoryIdByName.get(s.categoryName),
          createdAt: daysBefore(200),
        })),
      });
      const productRows = await tx.product.findMany();
      const productIdByName = new Map(productRows.map((p) => [p.name, p.id]));
      const items = specs.map((s) => ({ ...s, id: productIdByName.get(s.name) }));
      const orderable = items.filter((s) => !NEVER_ORDERED.has(s.index));

      // 4. Users
      await tx.user.createMany({
        data: userNames.map((name, i) => ({
          name,
          email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
          phone: i % 3 === 0 ? null : `+91 90000 ${10000 + i}`,
          passwordHash: FAKE_HASH,
          createdAt: daysBefore(200 - i * 3),
        })),
      });
      const users = await tx.user.findMany({ orderBy: { id: 'asc' } });

      // 5. Orders, each created together with its items
      for (let n = 0; n < ORDER_COUNT; n++) {
        const user = users[Math.floor(rand() ** 2 * ORDERING_USERS)]; // skewed: some users order a lot
        const daysAgo = randInt(0, 180);
        const createdAt = new Date(daysBefore(daysAgo).getTime() - randInt(0, 10) * 60 * 60 * 1000);
        const chosen = pickDistinct(orderable, randInt(1, 4));

        await tx.order.create({
          data: {
            userId: user.id,
            status: pickStatus(daysAgo),
            createdAt,
            items: {
              create: chosen.map((p) => ({
                productId: p.id,
                quantity: randInt(1, 5),
                // price snapshot: orders older than 90 days kept the old price
                unitPrice: money(p.hasPriceChange && daysAgo > 90 ? p.oldCents : p.cents),
              })),
            },
          },
        });
      }
    },
    { timeout: 30000 },
  );

  const [c, p, u, o, oi] = await Promise.all([
    prisma.category.count(),
    prisma.product.count(),
    prisma.user.count(),
    prisma.order.count(),
    prisma.orderItem.count(),
  ]);
  console.log({ categories: c, products: p, users: u, orders: o, orderItems: oi });
}

try {
  await seed();
} catch (err) {
  console.error('Seed failed:', err);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}