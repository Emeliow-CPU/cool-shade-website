/*
 * ─────────────────────────────────────────────────────────────────────────────
 *  COOL SHADE — SITE CONTENT
 *  This is the ONE file to edit for menu, prices, hours, specials, catering
 *  packages, packaged-food products and FAQ. The website and the checkout API
 *  both read it, so prices stay in sync.
 *
 *  Anything marked [REPLACE] is a realistic placeholder. Swap in real details.
 *  Prices are in US cents (1450 = $14.50) so math stays exact.
 *  Keep this file valid JavaScript: it is read by the browser AND by /api.
 * ─────────────────────────────────────────────────────────────────────────────
 */
window.CS_DATA = {
  site: {
    name: "Cool Shade Restaurant & Catering",
    shortName: "Cool Shade",
    tagline: "Authentic Jamaican food, hot, fresh or frozen.",
    established: 2023,
    phone: "(617) 866-3413",
    phoneHref: "+16178663413",
    email: "hello@coolshaderestaurant.com", // [REPLACE] real inbox
    url: "https://www.coolshaderestaurant.com",
    address: { street: "388 Blue Hill Ave", city: "Boston", region: "MA", zip: "02121", country: "US" },
    geo: { lat: 42.3117, lng: -71.0817 }, // approximate, confirm in Google Maps
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=388+Blue+Hill+Ave+Boston+MA",
    timezone: "America/New_York",
    // Shown as a slim bar at the top while content is still placeholder. Set to "" to hide.
    previewNotice: "Preview site: menu and prices are from our online ordering page. Some details are still being confirmed.",
    cateringPhone: "(617) 238-5894",
    cateringPhoneHref: "+16172385894",
    socials: {
      instagram: "https://www.instagram.com/cool_shade_restaurant/",
      facebook: "",  // [REPLACE] add Facebook page URL, or leave empty to hide
      tiktok: "",    // [REPLACE] add TikTok URL, or leave empty to hide
      google: "https://www.google.com/maps/search/?api=1&query=Cool+Shade+Restaurant+388+Blue+Hill+Ave+Boston",
      yelp: "https://www.yelp.com/search?find_desc=Cool+Shade+Restaurant&find_loc=Boston%2C+MA" // [REPLACE] direct Yelp page
    },
    // Cool Shade's own DoorDash-powered ordering page works today, so it is the fallback
    // whenever on-site Stripe checkout isn't connected.
    orderOnline: "https://order.online/store/cool-shade-blue-hill-ave-25481511",
    // THE THREE BIG APP BUTTONS. To switch to Clover or GoPrep later, paste the new link here.
    // A full https:// link opens that page; a #link goes to a section of this site.
    app: {
      order: "https://order.online/store/cool-shade-blue-hill-ave-25481511", // → Clover ordering link when ready
      supperClub: "#supper-club",                                            // → GoPrep link when ready
      catering: "#catering"
    },
    delivery: {
      doordash: "https://order.online/store/cool-shade-blue-hill-ave-25481511",
      grubhub: "https://www.grubhub.com/restaurant/cool-shade-388-blue-hill-avenue-boston/6364872"
    },
    rating: { value: 4.4, count: 513, source: "Grubhub" },
    // GA4 measurement ID, e.g. "G-XXXXXXX". Leave empty to disable analytics.
    ga4Id: "",
    // Online ordering settings
    ordering: {
      taxRate: 0.07,            // Massachusetts meals tax 6.25% + Boston local 0.75%
      deliveryFee: 499,         // [REPLACE]
      deliveryMinimum: 2500,    // [REPLACE]
      deliveryRadiusMiles: 3,   // [REPLACE]
      prepMinutes: 25,          // earliest pickup = now + prepMinutes
      slotMinutes: 15
    },
    newsletterCode: "COOLSHADE10"
  },

  // 24h "HH:MM". Use null for closed days.
  // Online ordering shows 11 AM to 10:30 PM. [REPLACE] confirm each day.
  hours: {
    mon: ["11:00", "22:30"],
    tue: ["11:00", "22:30"],
    wed: ["11:00", "22:30"],
    thu: ["11:00", "22:30"],
    fri: ["11:00", "22:30"],
    sat: ["11:00", "22:30"],
    sun: ["11:00", "22:30"]
  },

  // Specials banner on the home page. Leave the array empty to hide.
  specials: [
    { title: "Try the famous Loaded Patty", text: "Beef patty and coco bread stuffed with oxtail and mac & cheese. $15.50." },
    { title: "Now catering + food truck", text: "Bring the Cool Shade truck to your party, festival or office." }
  ],

  // Food truck stops shown in the app. Past stops disappear by themselves. Times are Boston time.
  // Leave empty when nothing is scheduled. Example:
  // { date: "2027-05-01", from: "11:00", to: "15:00", place: "Franklin Park", address: "1 Franklin Park Rd, Boston, MA" }
  truckStops: [],

  /*
   * MENU — categories, then items.
   * tags: "v" vegetarian, "vg" vegan, "gf" gluten-free
   * spice: 0 none, 1 mild, 2 medium, 3 hot
   * options: id of an option group below (sizes, sides, spice)
   * img: optional photo in /images
   */
  categories: [
    { id: "mains", name: "Mains" },
    { id: "pasta", name: "Rasta Pasta" },
    { id: "patties", name: "Patties" },
    { id: "wraps", name: "Wraps & Sandwiches" },
    { id: "wings", name: "Wings" },
    { id: "seafood", name: "Seafood & Lobster" },
    { id: "soups", name: "Soups" },
    { id: "sides", name: "Sides" }
  ],

  // Meals come with a choice of side, plantains and vegetables.
  optionGroups: {
    side: { label: "Choose your side", type: "one", choices: [
      { id: "rp", name: "Rice & peas", price: 0 },
      { id: "wr", name: "White rice", price: 0 },
      { id: "mc", name: "Mac & cheese", price: 0 },          // [REPLACE] confirm side choices
      { id: "rpp", name: "Rasta pasta", price: 0 }
    ]},
    gravy: { label: "Gravy", type: "one", choices: [
      { id: "on", name: "Gravy on rice", price: 0 },
      { id: "side", name: "Gravy on the side", price: 0 },
      { id: "none", name: "No gravy", price: 0 }
    ]},
    extras: { label: "Add extras", type: "many", choices: [
      { id: "pl", name: "Extra plantains", price: 300 },      // [REPLACE] confirm prices
      { id: "mc", name: "Side of mac & cheese", price: 1000 },
      { id: "pt", name: "Beef patty", price: 400 }
    ]},
    heat: { label: "Spice level", type: "one", choices: [
      { id: "0", name: "No jerk sauce", price: 0 },
      { id: "1", name: "Mild", price: 0 },
      { id: "2", name: "Medium", price: 0 },
      { id: "3", name: "Island hot", price: 0 }
    ]},
    flavor: { label: "Wing flavor", type: "one", choices: [
      { id: "jerk", name: "Jerk", price: 0 },                 // [REPLACE] confirm wing flavors
      { id: "bbq", name: "Bar-B", price: 0 },
      { id: "honey", name: "Honey jerk", price: 0 },
      { id: "plain", name: "Plain", price: 0 }
    ]},
    fish: { label: "How would you like it?", type: "one", choices: [
      { id: "fry", name: "Fried", price: 0 },
      { id: "steam", name: "Steamed", price: 0 },
      { id: "esc", name: "Escovitch", price: 0 }
    ]}
  },

  // Prices from Cool Shade's online ordering menu (Dec 2026). Confirm in-store prices.
  menu: [
    // ── Mains
    { id: "oxtail", cat: "mains", name: "Oxtail", price: 2699, spice: 1, tags: ["gf"], img: "meal-oxtail.webp", signature: true,
      desc: "Our most-loved plate. Fall-off-the-bone oxtail in rich gravy, with your side, plantains and vegetables.", options: ["side", "gravy", "extras"] },
    { id: "stew-chicken", cat: "mains", name: "Stew Chicken", price: 1699, spice: 1, tags: ["gf"], img: "meal-stew.webp", signature: true,
      desc: "The most-ordered dish on our menu. Browned and stewed in savory gravy, with your side, plantains and vegetables.", options: ["side", "gravy", "extras"] },
    { id: "jerk-chicken", cat: "mains", name: "Jerk Chicken", price: 1799, spice: 2, tags: ["gf"], img: "meal-jerk.webp",
      desc: "Grilled jerk chicken with seasoned rice and beans, fried plantains, cucumber and shredded vegetables.", options: ["side", "heat", "extras"] },
    { id: "curry-goat", cat: "mains", name: "Curried Goat", price: 2100, spice: 2, tags: ["gf"], img: "meal-curry.webp",
      desc: "Slow-cooked goat in Jamaican curry, with your side, plantains and vegetables.", options: ["side", "gravy", "extras"] },
    { id: "curry-chicken", cat: "mains", name: "Curried Chicken", price: 1699, spice: 1, tags: ["gf"],
      desc: "Tender chicken in golden curry, with your side, plantains and vegetables.", options: ["side", "gravy", "extras"] },
    { id: "bbf-chicken", cat: "mains", name: "Bar-B-Fried Chicken", price: 2000, spice: 1, tags: [],
      desc: "Crispy fried chicken tossed in our sticky Bar-B sauce. Saucy and packed with flavor.", options: ["side", "extras"] },
    { id: "fried-chicken", cat: "mains", name: "Fried Chicken", price: 2000, spice: 0, tags: [],
      desc: "Golden, well-seasoned Jamaican fried chicken with your side, plantains and vegetables.", options: ["side", "gravy", "extras"] },
    { id: "jerk-pork", cat: "mains", name: "Jerk Pork", price: 2000, spice: 2, tags: ["gf"],
      desc: "Smoky jerk pork with your side, plantains and vegetables.", options: ["side", "heat", "extras"] },
    { id: "stew-pork", cat: "mains", name: "Stew Pork", price: 2000, spice: 1, tags: ["gf"],
      desc: "Tender pork stewed down in brown gravy.", options: ["side", "gravy", "extras"] },
    { id: "stew-peas-pigstail", cat: "mains", name: "Stew Peas with Pigstail", price: 2200, spice: 1, tags: [],
      desc: "Red peas slow-cooked in coconut with pigstail and spinners.", options: ["side", "extras"] },
    { id: "stew-peas-pork", cat: "mains", name: "Stew Peas with Pork", price: 2200, spice: 1, tags: [],
      desc: "Red peas slow-cooked in coconut with pork and spinners.", options: ["side", "extras"] },
    // ── Rasta pasta
    { id: "rasta-pasta", cat: "pasta", name: "Rasta Pasta", price: 1700, spice: 2, tags: ["v"],
      desc: "Creamy jerk pasta with sweet peppers in red, gold and green. No meat.", options: ["heat"] },
    { id: "oxtail-rasta", cat: "pasta", name: "Oxtail Rasta Pasta", price: 2699, spice: 2, tags: [], img: "rasta-pasta.webp", signature: true,
      desc: "Our creamy rasta pasta topped with braised oxtail.", options: ["heat"] },
    { id: "shrimp-rasta", cat: "pasta", name: "Shrimp Rasta Pasta", price: 2400, spice: 2, tags: [],
      desc: "Rasta pasta loaded with seasoned shrimp.", options: ["heat"] },
    // ── Patties
    { id: "loaded-patty", cat: "patties", name: "Loaded Oxtail Patty", price: 1550, spice: 1, tags: [], img: "loaded-patty.webp", signature: true,
      desc: "Our famous one: beef patty and coco bread stuffed with oxtail and mac & cheese.", options: [] },
    { id: "patty", cat: "patties", name: "Beef Patty", price: 400, spice: 1, tags: [], img: "patties.webp",
      desc: "Flaky golden crust, spiced beef filling.", options: [] },
    { id: "patty-coco", cat: "patties", name: "Patty & Coco Bread with Cheese", price: 850, spice: 1, tags: [],
      desc: "A beef patty with melted cheese, tucked in soft coco bread.", options: [] },
    // ── Wraps & sandwiches
    { id: "jerk-wrap", cat: "wraps", name: "Jerk Chicken Wrap", price: 1650, spice: 2, tags: [], img: "jerk-wrap.webp",
      desc: "Jerk chicken with fresh veg and a little kick of spice, wrapped and toasted.", options: ["heat"] },
    { id: "salmon-wrap", cat: "wraps", name: "Jerk Salmon Wrap", price: 1800, spice: 1, tags: [],
      desc: "Flaky seasoned salmon with fresh veg in a toasted wrap.", options: ["heat"] },
    { id: "shrimp-wrap", cat: "wraps", name: "Jerk Shrimp Wrap", price: 1800, spice: 2, tags: [],             // [REPLACE] price
      desc: "Jerk shrimp with crunchy veg, wrapped tight.", options: ["heat"] },
    { id: "sweet-potato-wrap", cat: "wraps", name: "Sweet Potato Wrap", price: 1500, spice: 1, tags: ["v"],   // [REPLACE] price
      desc: "Roasted sweet potato and island veg. Our meat-free wrap.", options: [] },
    { id: "jerk-sandwich", cat: "wraps", name: "Jerk Chicken Sandwich", price: 1550, spice: 2, tags: [],
      desc: "Jerk chicken piled on a toasted bun.", options: ["heat"] },
    // ── Wings
    { id: "wings-6", cat: "wings", name: "6 Wings", price: 1200, spice: 1, tags: [], desc: "Choose your flavor.", options: ["flavor"] },
    { id: "wings-10", cat: "wings", name: "10 Wings", price: 1700, spice: 1, tags: [], desc: "Choose your flavor.", options: ["flavor"] },
    { id: "wings-10f", cat: "wings", name: "10 Wings with Fries", price: 2200, spice: 1, tags: [], desc: "Choose your flavor, with a side of fries.", options: ["flavor"] },
    { id: "wings-15", cat: "wings", name: "15 Wings", price: 2500, spice: 1, tags: [], desc: "Choose your flavor. Good for sharing.", options: ["flavor"] },
    // ── Seafood
    { id: "salmon", cat: "seafood", name: "Salmon", price: 2200, spice: 1, tags: ["gf"],
      desc: "Well-seasoned salmon, with your side, plantains and vegetables. A regulars' favorite.", options: ["side", "extras"] },
    { id: "fish", cat: "seafood", name: "Whole Fish", price: 3000, spice: 1, tags: ["gf"],
      desc: "Fried, steamed or escovitch, with your side, plantains and vegetables.", options: ["fish", "side", "extras"] },
    { id: "curry-shrimp", cat: "seafood", name: "Curried Shrimp", price: 2199, spice: 2, tags: ["gf"],
      desc: "Shrimp in Jamaican curry with your side, plantains and vegetables.", options: ["side", "extras"] },
    { id: "lobster-mac", cat: "seafood", name: "Lobster Mac", price: 2700, spice: 0, tags: [],
      desc: "Baked mac & cheese loaded with lobster.", options: [] },
    { id: "coconut-lobster", cat: "seafood", name: "Coconut Curry Lobster", price: 3700, spice: 2, tags: ["gf"],
      desc: "Lobster simmered in coconut curry, with your side, plantains and vegetables.", options: ["side", "extras"] },
    // ── Soups
    { id: "chicken-soup", cat: "soups", name: "Chicken Soup", price: 700, spice: 1, tags: [],
      desc: "Jamaican chicken soup with dumplings and ground provisions. A best seller.", options: [] },
    // ── Sides
    { id: "plantains", cat: "sides", name: "Plantains", price: 600, spice: 0, tags: ["vg", "gf"], desc: "Sweet, caramelized fried plantains.", options: [] },
    { id: "mac", cat: "sides", name: "Mac and Cheese", price: 1000, spice: 0, tags: ["v"], desc: "Baked, Caribbean style.", options: [] },
    { id: "rasta-side", cat: "sides", name: "Rasta Pasta (side)", price: 950, spice: 2, tags: ["v"], desc: "A side portion of our creamy rasta pasta.", options: [] }
  ],

  // CATERING — pricePerPerson in cents. [REPLACE] with real packages.
  catering: {
    minimumGuests: 10,
    packages: [
      { id: "office", name: "Office Lunch", pricePerPerson: 1800, minGuests: 10, img: "meal-stew.webp",
        blurb: "Individually boxed or buffet-style lunch that keeps a meeting happy.",
        includes: ["Choice of 2 mains", "Rice & peas or white rice", "Steamed cabbage", "Plantains", "Plates, cutlery & napkins"] },
      { id: "party", name: "Party Trays", pricePerPerson: 2400, minGuests: 15, img: "hero-sm.webp", popular: true,
        blurb: "Big, generous half and full pans for birthdays, graduations and game days.",
        includes: ["Choice of 3 mains", "2 sides", "Festival & coco bread", "Sorrel or ginger beer", "Chafing dishes & sterno"] },
      { id: "truck", name: "Food Truck", pricePerPerson: 2000, minGuests: 50, img: "truck.webp",
        blurb: "Park the Cool Shade truck at your festival, block party, campus or office and serve hot plates on the spot.",
        includes: ["Cooked to order on site", "Oxtail, stew chicken, curry goat, rasta pasta & loaded patties", "Guests can pay per plate, or you cover the tab", "Booked at the Hatch Shell & community events"] },
      { id: "event", name: "Weddings & Events", pricePerPerson: 3600, minGuests: 40, img: "catering.webp",
        blurb: "Full-service catering with staff, setup and a menu tailored to your day.",
        includes: ["Passed patties & jerk bites", "Choice of 4 mains", "3 sides & salad", "Dessert station", "Uniformed service staff", "Setup & cleanup"] }
    ],
    addons: [
      { id: "patties", name: "Patty platter (per guest)", perPerson: 400 },
      { id: "drinks", name: "Sorrel & ginger beer (per guest)", perPerson: 300 },
      { id: "dessert", name: "Rum cake & pudding (per guest)", perPerson: 450 },
      { id: "staff", name: "Service staff (flat, 4 hrs)", flat: 35000 },
      { id: "delivery", name: "Delivery & setup (flat)", flat: 7500 }
    ],
    mainChoices: ["Oxtail", "Stew Chicken", "Jerk Chicken", "Curried Goat", "Curried Chicken", "Rasta Pasta", "Bar-B-Fried Chicken", "Salmon", "Curried Shrimp", "Jerk Pork", "Loaded Patties", "Wings"]
  },

  // COOL SHADE FOODS — packaged ready-to-eat meals (12 oz frozen entrée line).
  // Prices are estimates until retail pricing is set. [REPLACE]
  foods: {
    formats: [
      { id: "frozen", name: "Frozen", text: "Fully cooked, ready-to-eat 12 oz entrées. Keep them for months in the freezer and heat in about 6 minutes." },
      { id: "fresh", name: "Fresh", text: "The same recipes cooked fresh each week and delivered by the Cool Shade Supper Club. Keeps 4 to 7 days in the fridge." },
      { id: "hot", name: "Hot", text: "Every dish is served hot at 388 Blue Hill Ave, at your catered event and from the Cool Shade food truck." }
    ],
    products: [
      { id: "jerk-chicken", name: "Jerk Chicken", sub: "with rice & peas and sweet plantains", heat: 3, accent: "#D63027", srp: "$9.99" },
      { id: "curry-goat", name: "Curry Goat", sub: "with white rice and steamed cabbage", heat: 2, accent: "#E26E18", srp: "$11.99" },
      { id: "oxtail", name: "Oxtail & Butter Beans", sub: "with rice & peas and sweet plantains", heat: 1, accent: "#6E3A1E", srp: "$12.99" },
      { id: "brown-stew", name: "Brown Stew Chicken", sub: "with rice & peas and island vegetables", heat: 1, accent: "#0E8B8D", srp: "$9.99" },
      { id: "curry-chicken", name: "Curry Chicken", sub: "with white rice and steamed cabbage", heat: 2, accent: "#7AB018", srp: "$9.99" },
      { id: "oxtail-rasta", name: "Oxtail Rasta Pasta", sub: "penne in creamy jerk sauce with sweet peppers", heat: 2, accent: "#138A36", srp: "$12.99" },
      { id: "jerk-pork", name: "Jerk Pork", sub: "with rice & peas and sweet plantains", heat: 3, accent: "#801E5C", srp: "$10.99" },
      { id: "stew-peas", name: "Stew Peas & Pork", sub: "with spinner dumplings and white rice", heat: 1, accent: "#E25468", srp: "$10.99" }
    ],
    scenes: [
      { img: "scene-family-dinner.webp", title: "Sunday dinner, sorted", text: "Heat a few boxes and put the whole spread on the table." },
      { img: "scene-office-lunch.webp", title: "A real lunch at your desk", text: "Six minutes in the office microwave. No sad salad." },
      { img: "scene-home-freezer.webp", title: "Stocked for the week", text: "Keep a few in the freezer for the nights you don't want to cook." },
      { img: "scene-supermarket.webp", title: "Coming to the freezer aisle", text: "We're bringing the line to local grocers next." }
    ],
    // [REPLACE] with real stockists as they come on board
    retailers: [
      { name: "Cool Shade, 388 Blue Hill Ave", note: "Ask at the counter. Available now" },
      { name: "Cool Shade Supper Club", note: "Fresh versions delivered within 20 miles" },
      { name: "Local grocers & bodegas", note: "Coming soon. Ask us about stocking" }
    ]
  },

  // COOL SHADE SUPPER CLUB — fresh meal subscription (founding-member pilot).
  // All prices are planning estimates. [REPLACE] when final.
  weekly: {
    boxSize: 8,
    pricePerMeal: 1399,
    pilotSize: 50,
    radiusMiles: 20,
    zones: [
      { id: "near", name: "Within 10 miles", fee: 699 },
      { id: "far", name: "10 to 20 miles", fee: 999 },
      { id: "pickup", name: "Pick up at the restaurant", fee: 0 }
    ],
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    addons: [
      { id: "sorrel", name: "Sorrel", price: 450, group: "Drinks" },
      { id: "ginger", name: "Ginger beer", price: 450, group: "Drinks" },
      { id: "drink4", name: "Drink 4-pack (mix & match)", price: 1600, group: "Drinks" },
      { id: "ricepeas", name: "Rice & peas", price: 400, group: "Sides" },
      { id: "plantain", name: "Fried plantain", price: 500, group: "Sides" },
      { id: "festival", name: "Festival", price: 400, group: "Sides" },
      { id: "cabbage", name: "Steamed cabbage", price: 400, group: "Sides" },
      { id: "macc", name: "Mac & cheese", price: 600, group: "Sides" },
      { id: "beefpatty", name: "Beef patty", price: 450, group: "Patties & sauces" },
      { id: "chickpatty", name: "Chicken patty", price: 450, group: "Patties & sauces" },
      { id: "jerksauce", name: "Bottled jerk sauce", price: 899, group: "Patties & sauces" },
      { id: "currysauce", name: "Bottled curry sauce", price: 899, group: "Patties & sauces" }
    ],
    faq: [
      { q: "How fresh are the meals?", a: "Cooked in our restaurant kitchen and delivered chilled, never frozen. They keep 4 to 7 days in the fridge and heat in about 3 minutes." },
      { q: "Can I skip a week or cancel?", a: "Yes. Skip, pause or cancel any time before your weekly cutoff." },
      { q: "Where do you deliver?", a: "Every day, anywhere within 20 miles of 388 Blue Hill Ave: Dorchester, Mattapan, Roxbury, Hyde Park, Jamaica Plain, Milton, Quincy, Brockton, Randolph, Malden and downtown. You can also pick up at the restaurant." },
      { q: "What does founding member mean?", a: "We're starting the Supper Club with 50 households. Founding members lock in launch pricing and help us choose the menu." }
    ]
  },

  /*
   * REVIEWS — paste real reviews from Google or Yelp (with permission). While this
   * list is empty the site shows "leave us a review" cards instead of fake quotes.
   * Format: { name: "Keisha R.", source: "Google", stars: 5, text: "Best oxtail in Boston..." }
   */
  reviews: [
    { name: "Benjamin D.", source: "Grubhub", stars: 5, text: "Delicious, generous portions, worth the wait." },
    { name: "Melanie", source: "Grubhub", stars: 5, text: "One of the best places to get food from. The stuffed beef patty is no joke." },
    { name: "Susan", source: "Grubhub", stars: 5, text: "Massive, well-seasoned portions. I really enjoy their salmon." },
    { name: "Cathy", source: "Grubhub", stars: 5, text: "My first time ordering: awesome, great flavor, big up to your chef, well worth the price." },
    { name: "Andreia", source: "Grubhub", stars: 5, text: "The chicken soup was awesome!!!" }
  ],

  faq: [
    { q: "Do you offer delivery?", a: "Yes. Order pickup or delivery from our online ordering page, or find us on Grubhub." },
    { q: "How spicy is the food?", a: "Our jerk has a real kick. Choose mild, medium, island hot, or no jerk sauce at all when you order. The menu marks heat with one to three peppers." },
    { q: "Do you have vegetarian options?", a: "Yes. Rasta pasta (no meat), the sweet potato wrap, plantains and mac & cheese are all meat-free. Look for the V tag." },
    { q: "Can I book the Cool Shade food truck?", a: "Yes. The truck serves festivals, block parties, campuses and offices. Choose Food Truck on the catering page or call " + "(617) 238-5894." },
    { q: "How far ahead should I book catering?", a: "Two weeks is ideal for events, and 48 hours is usually fine for office lunches. Call us for last-minute orders." },
    { q: "Can I dine in?", a: "Yes. Come sit in at 388 Blue Hill Ave. For groups of 6 or more, send a table request so we can get ready for you." },
    { q: "Where can I buy Cool Shade Foods meals?", a: "Ask at the restaurant, get them fresh every week through the Supper Club, and look for them at local stores soon. Retailers can apply for wholesale on the Cool Shade Foods page." }
  ]
};
