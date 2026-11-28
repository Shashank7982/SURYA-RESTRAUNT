import heroCurry from "@/assets/hero-curry.jpg";
import tandoor from "@/assets/tandoor.jpg";
import spices from "@/assets/spices.jpg";

export type GalleryDish = {
  id: string;
  name: string;
  category: string;
  desc: string;
  image: string;
  tag?: string;
};

// 30 authentic Indian fine dining dishes presented on black table cloth / dark moody luxury setting
export const galleryColumn1: GalleryDish[] = [
  {
    id: "dish-1",
    name: "Royal Murgh Makhani",
    category: "Signature Curry",
    desc: "Tender chicken simmered in velvety tomato gravy, fenugreek & cultured butter on black linen.",
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=80",
    tag: "Chef's Classic",
  },
  {
    id: "dish-2",
    name: "Tandoori Chicken Angara",
    category: "Charcoal Clay Oven",
    desc: "Yoghurt & Kashmiri chili marinated chicken charred over glowing wood charcoal.",
    image: "https://images.unsplash.com/photo-1517244683847-7456b63c5969?auto=format&fit=crop&w=700&q=80",
    tag: "Tandoor Grilled",
  },
  {
    id: "dish-3",
    name: "Kashmiri Lamb Rogan Josh",
    category: "Slow Simmered",
    desc: "Braised lamb shoulder with ratan jot, dry ginger, cloves and dark aromatic gravy.",
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=80",
    tag: "Rich & Savory",
  },
  {
    id: "dish-4",
    name: "Awadhi Gosht Dum Biryani",
    category: "Royal Biryani",
    desc: "Fragrant aged Basmati sealed with saffron, whole cardamom and tender bone-in cuts.",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80",
    tag: "Dum Pukht",
  },
  {
    id: "dish-5",
    name: "Artisan Samosa Chaat",
    category: "Gourmet Starter",
    desc: "Handcrafted spiced potato pastries, spiced chickpeas, sweet tamarind & mint drizzle.",
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80",
    tag: "Vegetarian",
  },
  {
    id: "dish-6",
    name: "Nawabi Dum Pukht Biryani",
    category: "Rice Specialties",
    desc: "Golden saffron rice garnished with caramelized shallots, mint and roasted cashews.",
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=700&q=80",
    tag: "Signature Rice",
  },
  {
    id: "dish-7",
    name: "Velvet Butter Chicken Grand Cru",
    category: "Clay Pot Classic",
    desc: "Smoked tandoori morsels in silk-smooth makhani sauce on black artisan slate.",
    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=700&q=80",
    tag: "Popular",
  },
  {
    id: "dish-8",
    name: "Paneer Tikka Shashlik",
    category: "From the Tandoor",
    desc: "House-made pressed cottage cheese skewered with crisp bell peppers and charred onions.",
    image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=700&q=80",
    tag: "Vegetarian",
  },
  {
    id: "dish-9",
    name: "Dal Makhani 24-Hour",
    category: "Lentil Specialty",
    desc: "Black urad lentils simmered overnight on live embers with churned country butter.",
    image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=700&q=80",
    tag: "Traditional",
  },
  {
    id: "dish-10",
    name: "Raan-e-Sikandari Lamb",
    category: "Slow Roast",
    desc: "Braised shank infused with royal cumin, star anise and toasted saffron ribbons.",
    image: "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=700&q=80",
    tag: "Chef's Cut",
  },
];

export const galleryColumn2: GalleryDish[] = [
  {
    id: "dish-11",
    name: "Tandoori Tiger Prawns",
    category: "Coastal Seafood",
    desc: "Jumbo king prawns rubbed with ajwain seeds, lime zest and roasted over woodfire.",
    image: "https://images.unsplash.com/photo-1574484284002-952d92456975?auto=format&fit=crop&w=700&q=80",
    tag: "Seafood Deluxe",
  },
  {
    id: "dish-12",
    name: "Murgh Malai Kebab",
    category: "Tandoori Starter",
    desc: "Cream-marinated chicken medallions grilled with green cardamom and white pepper.",
    image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=700&q=80",
    tag: "Mild & Tender",
  },
  {
    id: "dish-13",
    name: "Lahori Palak Paneer",
    category: "Vegetarian Gourmet",
    desc: "Farm spinach purée tempered with roasted garlic, cumin and fresh artisan paneer.",
    image: "https://images.unsplash.com/photo-1617692855027-33b14f061079?auto=format&fit=crop&w=700&q=80",
    tag: "Farm Fresh",
  },
  {
    id: "dish-14",
    name: "Ghee & Garlic Butter Naan",
    category: "Artisan Tandoori Bread",
    desc: "Blistered clay oven flatbread brushed with organic ghee, coriander and minced garlic.",
    image: "https://images.unsplash.com/photo-1625398407796-82650a8c135f?auto=format&fit=crop&w=700&q=80",
    tag: "Baked Fresh",
  },
  {
    id: "dish-15",
    name: "Royal Mughal Grand Thali",
    category: "Curated Selection",
    desc: "A banquet platter of curries, lentils, fragrant pilaf and tandoor breads on dark cloth.",
    image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=700&q=80",
    tag: "Full Experience",
  },
  {
    id: "dish-16",
    name: "Charcoal Seekh Kebab",
    category: "Spiced Skewer",
    desc: "Minced lamb infused with mint, ginger and garam masala flame-roasted to perfection.",
    image: "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=700&q=80",
    tag: "Smoked Meat",
  },
  {
    id: "dish-17",
    name: "Shahi Paneer Butter Masala",
    category: "Cottage Cheese Curry",
    desc: "Golden cottage cheese batons cooked in rich cashew and sun-ripened tomato gravy.",
    image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=700&q=80",
    tag: "Velvety",
  },
  {
    id: "dish-18",
    name: "Kadai Gosht Pepper Fry",
    category: "Wok Special",
    desc: "Wok-tossed boneless meat with crushed coriander seeds, dried chilies and fresh ginger.",
    image: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=700&q=80",
    tag: "Robust Spices",
  },
  {
    id: "dish-19",
    name: "Surya Heritage Curry",
    category: "House Specialty",
    desc: "Our family secret recipe cooked with freshly toasted whole spices in dark cast iron.",
    image: heroCurry,
    tag: "Heritage Dish",
  },
  {
    id: "dish-20",
    name: "Khyber Charcoal Skewers",
    category: "Open Fire Grill",
    desc: "Flame-licked skewers sizzling over glowing embers, served with mint raita.",
    image: tandoor,
    tag: "Live Charcoal",
  },
];

export const galleryColumn3: GalleryDish[] = [
  {
    id: "dish-21",
    name: "Nizam Hyderabadi Handi",
    category: "Dum Rice",
    desc: "Earthen pot sealed with whole spices and basmati rice, releasing fragrant steam.",
    image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=700&q=80",
    tag: "Handi Sealed",
  },
  {
    id: "dish-22",
    name: "Charred Peshawari Chops",
    category: "Prime Lamb",
    desc: "Lamb cutlets marinated in raw papaya, toasted cumin, mustard oil and rock salt.",
    image: "https://images.unsplash.com/photo-1567337710282-00832b415979?auto=format&fit=crop&w=700&q=80",
    tag: "Prime Cut",
  },
  {
    id: "dish-23",
    name: "Amritsari Fish Tikka",
    category: "Fresh Catch",
    desc: "Delicate fish fillets enveloped in carom-spiced batter, crisp-fried to golden amber.",
    image: "https://images.unsplash.com/photo-1626777553635-be02fe20409a?auto=format&fit=crop&w=700&q=80",
    tag: "Crispy & Light",
  },
  {
    id: "dish-24",
    name: "Kashmiri Zafrani Kheer",
    category: "Royal Dessert",
    desc: "Condensed milk rice pudding infused with saffron threads, pistachios and silver vark.",
    image: "https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=700&q=80",
    tag: "Sweet Finish",
  },
  {
    id: "dish-25",
    name: "Murgh Kadai Peshawari",
    category: "Iron Skillet",
    desc: "Simmered chicken breast tossed with charred capsicum, ripe tomatoes and coarse spices.",
    image: "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?auto=format&fit=crop&w=700&q=80",
    tag: "Bold Flavours",
  },
  {
    id: "dish-26",
    name: "Tandoori Platter Royale",
    category: "Chef Degustation",
    desc: "Assortment of kebabs, tikka morsels and grilled paneer presented on black slate.",
    image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=700&q=80",
    tag: "Sharing Board",
  },
  {
    id: "dish-27",
    name: "Warm Shahi Gulab Jamun",
    category: "Signature Sweet",
    desc: "Milk dumplings steeped in rosewater and green cardamom syrup on midnight porcelain.",
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=700&q=80",
    tag: "Warm Dessert",
  },
  {
    id: "dish-28",
    name: "Crisp Garden Chaat",
    category: "Fresh Greens",
    desc: "Market greens, pomegranate pearls, pickled onions with lemon cumin vinaigrette.",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80",
    tag: "Refreshing",
  },
  {
    id: "dish-29",
    name: "Smoked Lucknowi Seekh",
    category: "Signature Kebab",
    desc: "Fine-minced skewers smoked with clove coals and basted with melted ghee.",
    image: "https://images.unsplash.com/photo-1631515242808-497c3fbd3972?auto=format&fit=crop&w=700&q=80",
    tag: "Clove Smoked",
  },
  {
    id: "dish-30",
    name: "Surya Whole Spice Selection",
    category: "Aromatic Foundation",
    desc: "Whole green cardamom, cinnamon quills, star anise and saffron in brass serving bowls.",
    image: spices,
    tag: "Authentic Spices",
  },
];
