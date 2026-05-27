// Shree Royal Nuts and Agro - Mock Data Store and localStorage synchronization

const INITIAL_PRODUCTS = [
  {
    id: "makhana-salted",
    name: "Shree Royal Classic Himalayan Salted Makhana",
    category: "makhana",
    categoryName: "Makhana Special",
    price: 199,
    description: "Premium handpicked foxnuts, slow-roasted to crispy perfection in pure cow ghee and seasoned with pink Himalayan sea salt. High in protein, low in calories, and 100% natural.",
    image: "assets/category_makhana.png",
    rating: 4.8,
    reviewsCount: 42,
    weightOptions: [
      { label: "100g Jar", priceOffset: 0 },
      { label: "250g Jar", priceOffset: 250 },
      { label: "500g Family Pack", priceOffset: 500 }
    ],
    inStock: true,
    featured: true,
    badge: "Bestseller"
  },
  {
    id: "makhana-saffron",
    name: "Shree Royal Kashmiri Saffron Makhana",
    category: "makhana",
    categoryName: "Makhana Special",
    price: 299,
    description: "Exquisite gourmet roasted foxnuts coated with a delicate infusion of hand-harvested Kashmiri saffron, real cardamom, and organic honey. A royal sweet-savory luxury treat.",
    image: "assets/category_makhana.png",
    rating: 4.9,
    reviewsCount: 28,
    weightOptions: [
      { label: "100g Jar", priceOffset: 0 },
      { label: "250g Jar", priceOffset: 350 },
      { label: "500g Family Pack", priceOffset: 680 }
    ],
    inStock: true,
    featured: true,
    badge: "Royal Special"
  },
  {
    id: "makhana-periperi",
    name: "Shree Royal Spicy Peri Peri Makhana",
    category: "makhana",
    categoryName: "Makhana Special",
    price: 220,
    description: "For the spice connoisseurs. Crispy roasted foxnuts dusted with our proprietary, hot and tangy African Bird's Eye chili (Peri Peri) spice blend. A perfect guilt-free evening snack.",
    image: "assets/category_makhana.png",
    rating: 4.7,
    reviewsCount: 31,
    weightOptions: [
      { label: "100g Jar", priceOffset: 0 },
      { label: "250g Jar", priceOffset: 260 },
      { label: "500g Family Pack", priceOffset: 520 }
    ],
    inStock: true,
    featured: false,
    badge: "Trending"
  },
  {
    id: "makhana-caramel",
    name: "Shree Royal Butter Caramel Glazed Makhana",
    category: "makhana",
    categoryName: "Makhana Special",
    price: 249,
    description: "Sweet, crunchy, and absolutely delicious. Crunchy roasted foxnuts glazed with luxury butter caramel. Keeps you energized and satisfies your sweet tooth healthily.",
    image: "assets/category_makhana.png",
    rating: 4.6,
    reviewsCount: 19,
    weightOptions: [
      { label: "100g Jar", priceOffset: 0 },
      { label: "250g Jar", priceOffset: 300 }
    ],
    inStock: true,
    featured: false,
    badge: "Kids Favorite"
  },
  {
    id: "cashews-jumbo",
    name: "Shree Royal Premium W180 Jumbo Cashews",
    category: "dryfruits",
    categoryName: "Dry Fruits",
    price: 399,
    description: "The king of cashews. Extra-large W180 grade white jumbo cashews, sweet, creamy, and loaded with essential nutrients. Sourced directly from standard orchards in Konkan.",
    image: "assets/category_dryfruits.png",
    rating: 4.9,
    reviewsCount: 65,
    weightOptions: [
      { label: "250g Box", priceOffset: 0 },
      { label: "500g Luxury Tin", priceOffset: 380 },
      { label: "1kg Elite Pack", priceOffset: 1100 }
    ],
    inStock: true,
    featured: true,
    badge: "Premium Grade"
  },
  {
    id: "almonds-california",
    name: "Shree Royal Select California Almonds",
    category: "dryfruits",
    categoryName: "Dry Fruits",
    price: 349,
    description: "Premium grade California almonds, uniform size, high oil content, and beautifully crisp. Perfect source of vitamin E and dietary fiber for your daily wellness.",
    image: "assets/category_dryfruits.png",
    rating: 4.8,
    reviewsCount: 54,
    weightOptions: [
      { label: "250g Box", priceOffset: 0 },
      { label: "500g Luxury Tin", priceOffset: 330 },
      { label: "1kg Elite Pack", priceOffset: 950 }
    ],
    inStock: true,
    featured: true,
    badge: "100% Organic"
  },
  {
    id: "pista-iranian",
    name: "Shree Royal Roasted & Salted Iranian Pistachios",
    category: "dryfruits",
    categoryName: "Dry Fruits",
    price: 449,
    description: "Premium salted and lightly roasted Iranian pistachios. Easy-to-open shells revealing emerald green, rich nuts. Seasoned perfectly with salt for a savory burst.",
    image: "assets/category_dryfruits.png",
    rating: 4.7,
    reviewsCount: 38,
    weightOptions: [
      { label: "250g Box", priceOffset: 0 },
      { label: "500g Luxury Tin", priceOffset: 430 }
    ],
    inStock: true,
    featured: false,
    badge: "Imported"
  },
  {
    id: "hamper-majestic",
    name: "Shree Royal Majestic Festive Gift Hamper",
    category: "hampers",
    categoryName: "Luxury Hampers",
    price: 1499,
    description: "A gorgeous green-and-gold gift box containing an assortment of luxury: W180 Jumbo Cashews (200g), Premium California Almonds (200g), Himalayan Salted Makhana (80g Jar), and Kashmiri Saffron Makhana (80g Jar). Make celebrations royal.",
    image: "assets/category_hampers.png",
    rating: 5.0,
    reviewsCount: 22,
    weightOptions: [
      { label: "Standard Gift Box", priceOffset: 0 }
    ],
    inStock: true,
    featured: true,
    badge: "Festive Pick"
  },
  {
    id: "hamper-heritage",
    name: "Shree Royal Golden Heritage Box",
    category: "hampers",
    categoryName: "Luxury Hampers",
    price: 2499,
    description: "Our signature luxury gift box featuring a gold-engraved velvet exterior. Holds Almonds (250g), Cashews (250g), Pistachios (250g), Salted Makhana (100g), and a small glass jar of pure Kashmiri Kesar (Saffron) (1g) with an antique brass spoon.",
    image: "assets/category_hampers.png",
    rating: 5.0,
    reviewsCount: 15,
    weightOptions: [
      { label: "Elite Gold Box", priceOffset: 0 }
    ],
    inStock: true,
    featured: true,
    badge: "Limited Edition"
  }
];

const INITIAL_REVIEWS = [
  {
    id: "rev-1",
    productId: "makhana-salted",
    name: "Amit Sharma",
    rating: 5,
    comment: "Absolutely outstanding quality. The makhanas are huge, fresh, and perfectly crunchy. Unlike standard store-bought ones, these don't feel greasy and are salted just right.",
    date: "2026-05-15",
    avatar: "AS"
  },
  {
    id: "rev-2",
    productId: "makhana-saffron",
    name: "Priya Patel",
    rating: 5,
    comment: "The Saffron Makhana is a revelation! It has a subtle honey sweetness and the scent of real saffron. Very premium packaging too. Will buy again for gifting.",
    date: "2026-05-20",
    avatar: "PP"
  },
  {
    id: "rev-3",
    productId: "cashews-jumbo",
    name: "Rajesh Menon",
    rating: 5,
    comment: "True to their W180 grading. These cashews are massive and have a beautiful sweet, buttery texture. Packaging keeps them very crisp.",
    date: "2026-05-22",
    avatar: "RM"
  },
  {
    id: "rev-4",
    productId: "hamper-majestic",
    name: "Divya Gupta",
    rating: 5,
    comment: "Ordered 10 boxes for corporate gifting. Clients were blown away by the royal packaging and high quality contents. Shree Royal is now my go-to luxury dry fruits brand.",
    date: "2026-05-24",
    avatar: "DG"
  }
];

const INITIAL_ORDERS = [
  {
    id: "SR-98421",
    customer: {
      name: "Rohan Kapoor",
      email: "rohan.kapoor@example.com",
      phone: "+91 98765 43210",
      address: "12, Royal Regency, Bandra West, Mumbai, 400050"
    },
    items: [
      { productId: "makhana-salted", name: "Shree Royal Classic Himalayan Salted Makhana", weight: "250g Jar", quantity: 2, price: 449 }
    ],
    couponCode: "ROYAL15",
    discount: 134.7,
    subtotal: 898,
    tax: 45,
    shipping: 0,
    total: 808.3,
    status: "Delivered",
    paymentMethod: "UPI (Razorpay)",
    date: "2026-05-25T14:32:00.000Z"
  },
  {
    id: "SR-98422",
    customer: {
      name: "Sneha Reddy",
      email: "sneha.reddy@example.com",
      phone: "+91 98123 45678",
      address: "Flat 405, Gold Crest Towers, Jubilee Hills, Hyderabad, 500033"
    },
    items: [
      { productId: "hamper-majestic", name: "Shree Royal Majestic Festive Gift Hamper", weight: "Standard Gift Box", quantity: 1, price: 1499 },
      { productId: "cashews-jumbo", name: "Shree Royal Premium W180 Jumbo Cashews", weight: "500g Luxury Tin", quantity: 1, price: 779 }
    ],
    couponCode: "",
    discount: 0,
    subtotal: 2278,
    tax: 114,
    shipping: 0,
    total: 2392,
    status: "Shipped",
    paymentMethod: "Credit Card (Razorpay)",
    date: "2026-05-26T10:15:00.000Z"
  },
  {
    id: "SR-98423",
    customer: {
      name: "Ananya Sen",
      email: "ananya.sen@example.com",
      phone: "+91 97766 55443",
      address: "Block C, Primrose Estates, Salt Lake, Kolkata, 700091"
    },
    items: [
      { productId: "makhana-saffron", name: "Shree Royal Kashmiri Saffron Makhana", weight: "100g Jar", quantity: 3, price: 299 }
    ],
    couponCode: "MAKHANA10",
    discount: 89.7,
    subtotal: 897,
    tax: 45,
    shipping: 50,
    total: 902.3,
    status: "Pending",
    paymentMethod: "Net Banking (Razorpay)",
    date: "2026-05-27T08:45:00.000Z"
  }
];

// Helper functions for LocalStorage management
const store = {
  get(key, defaultValue) {
    const val = localStorage.getItem(`shree_royal_${key}`);
    if (!val) {
      if (defaultValue !== undefined) {
        this.set(key, defaultValue);
        return defaultValue;
      }
      return null;
    }
    try {
      return JSON.parse(val);
    } catch (e) {
      return val;
    }
  },
  
  set(key, value) {
    localStorage.setItem(`shree_royal_${key}`, JSON.stringify(value));
  },

  initializeState() {
    this.get("products", INITIAL_PRODUCTS);
    this.get("reviews", INITIAL_REVIEWS);
    this.get("orders", INITIAL_ORDERS);
    this.get("cart", []);
    this.get("wishlist", []);
    this.get("user", null);
  }
};

// Initialize on load
store.initializeState();
window.ShreeStore = store;
