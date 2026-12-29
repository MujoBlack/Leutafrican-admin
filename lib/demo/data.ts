type Doc = Record<string, any> & { _id: string };

const id = (kind: number, n: number) =>
  `${kind}`.padStart(4, "0") + `${n}`.padStart(20, "0");

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000);

const sampleProducts: [string, string, number, string, number, number, number[]][] = [
  // title, photo folder, photos, category, price, expense, collections
  ["Striped Handbag", "bag", 4, "Bags", 68, 27, [1, 4]],
  ["Wide Brim Sun Hat", "hat", 5, "Hats", 38, 14, [2, 4]],
  ["Off-Shoulder Dress", "dress", 5, "Dresses", 95, 37, [1, 2, 3]],
  ["Light Beach Shirt", "top", 5, "Tops", 45, 17, [2, 3]],
];

const sampleCollections = [
  ["New Arrivals", "new_arrivals.png", "The latest pieces from our makers."],
  ["Spring", "spring.png", "Light pieces for warmer days."],
  ["Fashion", "fashion.png", "Statement pieces for a special day."],
  ["Trending", "trending.png", "What everyone is buying this month."],
];

const sampleCustomers = ["Amina Example", "Noah Example", "Lea Example"];

export const createDemoData = (): Record<string, Doc[]> => {
  const products: Doc[] = sampleProducts.map(
    ([title, folder, photos, category, price, expense, collections], i) => ({
      _id: id(1, i + 1),
      title,
      description: `${title}, a sample product to show how the dashboard works.`,
      media: Array.from(
        { length: photos },
        (_, n) => `/products/${folder}/${n + 1}.jpg`
      ),
      category,
      collections: collections.map((n) => id(2, n)),
      tags: ["sample"],
      sizes: ["Dresses", "Tops"].includes(category) ? ["S", "M", "L"] : [],
      colors: ["Natural"],
      price,
      expense,
      createdAt: daysAgo(i),
      updatedAt: daysAgo(i),
    })
  );

  const collections: Doc[] = sampleCollections.map(([title, image, description], i) => ({
    _id: id(2, i + 1),
    title,
    description,
    image: `/collections/${image}`,
    products: products
      .filter((product) => product.collections.includes(id(2, i + 1)))
      .map((product) => product._id),
    createdAt: daysAgo(i),
    updatedAt: daysAgo(i),
  }));

  const orders: Doc[] = Array.from({ length: 14 }, (_, i) => {
    const items = [products[i % products.length], products[(i + 1) % products.length]];

    return {
      _id: id(3, i + 1),
      customerClerkId: `demo_customer_${i % sampleCustomers.length}`,
      products: items.map((product, n) => ({
        product: product._id,
        color: "Natural",
        size: product.sizes[1] ?? "N/A",
        quantity: n + 1,
      })),
      shippingAddress: {
        street: `Musterstrasse ${i + 1}`,
        city: "Zürich",
        state: "ZH",
        postalCode: "8000",
        country: "CH",
      },
      shippingRate: "Standard",
      totalAmount: items[0].price + items[1].price * 2,
      createdAt: daysAgo(i * 13),
    };
  });

  const customers: Doc[] = sampleCustomers.map((name, i) => ({
    _id: id(4, i + 1),
    clerkId: `demo_customer_${i}`,
    name,
    email: `customer${i + 1}@example.com`,
    orders: orders
      .filter((order) => order.customerClerkId === `demo_customer_${i}`)
      .map((order) => order._id),
    createdAt: daysAgo(i * 13),
    updatedAt: daysAgo(i * 13),
  }));

  return { Product: products, Collection: collections, Order: orders, Customer: customers };
};
