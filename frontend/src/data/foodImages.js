const pexels = (id) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=800`;

export function getLocalImageUrl(path) {
  if (!path?.startsWith("/images/")) return path;
  return `${import.meta.env.BASE_URL}${path.slice(1)}`;
}

const LOCAL_FALLBACKS = {
  biryani: "/images/biryani.jpg",
  butterChicken: "/images/butter-chicken.jpg",
  healthyBowl: "/images/healthy-bowl.jpg",
  idliSambar: "/images/idli-sambar.jpg",
  pavBhaji: "/images/pav-bhaji.jpg",
};

const DISH_PHOTO_BY_NAME = {
  "mysore masala dosa": "/images/dishes/mysore-masala-dosa.jpg",
  "masala dosa": "/images/dishes/masala-dosa.jpg",
  "rava upma": "/images/dishes/rava-upma.jpg",
  "idli sambar": "/images/dishes/idli-sambar.jpg",
  "medu vada": "/images/dishes/medu-vada.jpg",
  "chettinad chicken": "/images/dishes/chettinad-chicken.jpg",
  "lemon rice": "/images/dishes/lemon-rice.jpg",
  "veg manchurian": "/images/dishes/veg-manchurian.jpg",
  "kung pao chicken": "/images/dishes/kung-pao-chicken.jpg",
  "chilli paneer": "/images/dishes/chilli-paneer.jpg",
  "schezwan fried rice": "/images/dishes/schezwan-fried-rice.jpg",
  "egg fried rice": "/images/dishes/egg-fried-rice.jpg",
  "veg hakka noodles": "/images/dishes/veg-hakka-noodles.jpg",
  "paneer biryani": "/images/dishes/paneer-biryani.jpg",
  "egg biryani": "/images/dishes/egg-biryani.jpg",
  "veg dum biryani": "/images/dishes/veg-dum-biryani.jpg",
  "mutton biryani": "/images/dishes/mutton-biryani.jpg",
  "hyderabadi chicken biryani": "/images/dishes/hyderabadi-chicken-biryani.jpg",
  "pav bhaji": "/images/dishes/pav-bhaji.jpg",
  "vada pav": "/images/dishes/vada-pav.jpg",
  "pani puri": "/images/dishes/pani-puri.jpg",
  dabeli: "/images/dishes/dabeli.jpg",
  "bhel puri": "/images/dishes/bhel-puri.jpg",
  "chicken kathi roll": "/images/dishes/chicken-kathi-roll.jpg",
  "sprouts chaat": "/images/dishes/sprouts-chaat.jpg",
  "paneer tikka salad": "/images/dishes/paneer-tikka-salad.jpg",
  "millet khichdi": "/images/dishes/millet-khichdi.jpg",
  "grilled chicken bowl": "/images/dishes/grilled-chicken-bowl.jpg",
  "quinoa salad": "/images/dishes/quinoa-salad.jpg",
  rasmalai: "/images/dishes/rasmalai.jpg",
  "fruit custard": "/images/dishes/fruit-custard.jpg",
  "peanut chikki": "/images/dishes/peanut-chikki.jpg",
  "gulab jamun": "/images/dishes/gulab-jamun.jpg",
  "chocolate brownie": "/images/dishes/chocolate-brownie.jpg",
  "jeera rice": "/images/dishes/jeera-rice.jpg",
  "chole bhature": "/images/dishes/chole-bhature.jpg",
  "dal makhani": "/images/dishes/dal-makhani.jpg",
  "aloo paratha": "/images/dishes/aloo-paratha.jpg",
  "rogan josh": "/images/dishes/rogan-josh.jpg",
  "butter chicken": "/images/dishes/butter-chicken.jpg",
  "kadai paneer": "/images/dishes/kadai-paneer.jpg",
  "paneer butter masala": "/images/dishes/paneer-butter-masala.jpg",
  "veg thali": "/images/dishes/veg-thali.jpg",
  "fish fry": "/images/dishes/fish-fry.jpg",
  "crab masala": "/images/dishes/crab-masala.jpg",
  "prawn curry": "/images/dishes/prawn-curry.jpg",
};

const POOLS = {
  chickenBiryani: {
    urls: [
      LOCAL_FALLBACKS.biryani,
      pexels(28674660),
      pexels(4224304),
    ],
    fallback: LOCAL_FALLBACKS.biryani,
  },
  muttonBiryani: {
    urls: [
      pexels(32825907),
      pexels(4224304),
      pexels(28674660),
    ],
    fallback: LOCAL_FALLBACKS.biryani,
  },
  eggBiryani: {
    urls: [
      pexels(9738983),
      pexels(31537385),
      pexels(35287414),
      pexels(35071825),
    ],
    fallback: LOCAL_FALLBACKS.biryani,
  },
  paneerBiryani: {
    urls: [
      pexels(9609859),
      pexels(37303308),
    ],
    fallback: LOCAL_FALLBACKS.biryani,
  },
  vegBiryani: {
    urls: [
      pexels(37303308),
      pexels(9609859),
    ],
    fallback: LOCAL_FALLBACKS.biryani,
  },
  masalaDosa: {
    urls: [
      "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80",
      pexels(35514447),
      pexels(20422123),
    ],
    fallback: LOCAL_FALLBACKS.idliSambar,
  },
  mysoreDosa: {
    urls: [
      pexels(35514447),
      pexels(20422123),
    ],
    fallback: LOCAL_FALLBACKS.idliSambar,
  },
  idliSambar: {
    urls: [
      LOCAL_FALLBACKS.idliSambar,
      pexels(35514447),
      pexels(20422123),
    ],
    fallback: LOCAL_FALLBACKS.idliSambar,
  },
  meduVada: {
    urls: [
      pexels(35514447),
      pexels(20422123),
    ],
    fallback: LOCAL_FALLBACKS.idliSambar,
  },
  ravaUpma: {
    urls: [
      pexels(35514447),
      pexels(20422123),
    ],
    fallback: LOCAL_FALLBACKS.idliSambar,
  },
  butterChicken: {
    urls: [
      LOCAL_FALLBACKS.butterChicken,
      pexels(29684990),
    ],
    fallback: LOCAL_FALLBACKS.butterChicken,
  },
  chettinadChicken: {
    urls: [
      pexels(29684990),
      pexels(29684993),
      LOCAL_FALLBACKS.butterChicken,
    ],
    fallback: LOCAL_FALLBACKS.butterChicken,
  },
  roganJosh: {
    urls: [
      pexels(29684993),
      pexels(29684990),
    ],
    fallback: LOCAL_FALLBACKS.butterChicken,
  },
  paneerButterMasala: {
    urls: [
      pexels(9609838),
      pexels(9609835),
    ],
    fallback: LOCAL_FALLBACKS.butterChicken,
  },
  kadaiPaneer: {
    urls: [
      pexels(9609835),
      pexels(9609838),
    ],
    fallback: LOCAL_FALLBACKS.butterChicken,
  },
  dalMakhani: {
    urls: [
      pexels(37182513),
      pexels(9609838),
    ],
    fallback: LOCAL_FALLBACKS.butterChicken,
  },
  alooParatha: {
    urls: [
      pexels(39833402),
      pexels(8148149),
    ],
    fallback: LOCAL_FALLBACKS.idliSambar,
  },
  vegThali: {
    urls: [
      pexels(8148149),
      pexels(39833402),
    ],
    fallback: LOCAL_FALLBACKS.idliSambar,
  },
  kathiRoll: {
    urls: [
      pexels(29173104),
    ],
    fallback: LOCAL_FALLBACKS.pavBhaji,
  },
  hakkaNoodles: {
    urls: [
      pexels(39359499),
      pexels(9045147),
      pexels(28445828),
    ],
    fallback: LOCAL_FALLBACKS.pavBhaji,
  },
  eggFriedRice: {
    urls: [
      pexels(3926124),
      pexels(34683317),
    ],
    fallback: LOCAL_FALLBACKS.biryani,
  },
  schezwanFriedRice: {
    urls: [
      pexels(34683317),
      pexels(37173662),
      pexels(3926124),
    ],
    fallback: LOCAL_FALLBACKS.biryani,
  },
  ricePlain: {
    urls: [
      pexels(37173662),
      pexels(3926124),
    ],
    fallback: LOCAL_FALLBACKS.biryani,
  },
  chilliPaneer: {
    urls: [
      pexels(29631468),
      pexels(31783383),
    ],
    fallback: LOCAL_FALLBACKS.butterChicken,
  },
  vegManchurian: {
    urls: [
      pexels(29631489),
      pexels(35071824),
    ],
    fallback: LOCAL_FALLBACKS.butterChicken,
  },
  kungPaoChicken: {
    urls: [
      pexels(35071824),
      pexels(29631468),
    ],
    fallback: LOCAL_FALLBACKS.butterChicken,
  },
  prawnCurry: {
    urls: [
      pexels(12561892),
      pexels(15059057),
    ],
    fallback: LOCAL_FALLBACKS.butterChicken,
  },
  fishFry: {
    urls: [
      pexels(4870472),
    ],
    fallback: LOCAL_FALLBACKS.butterChicken,
  },
  crabMasala: {
    urls: [
      pexels(31761288),
      pexels(12561892),
    ],
    fallback: LOCAL_FALLBACKS.butterChicken,
  },
  pavBhaji: {
    urls: [
      LOCAL_FALLBACKS.pavBhaji,
      pexels(11818239),
    ],
    fallback: LOCAL_FALLBACKS.pavBhaji,
  },
  choleBhature: {
    urls: [
      pexels(11818239),
      LOCAL_FALLBACKS.pavBhaji,
    ],
    fallback: LOCAL_FALLBACKS.pavBhaji,
  },
  paniPuri: {
    urls: [
    ],
    fallback: LOCAL_FALLBACKS.pavBhaji,
  },
  bhelPuri: {
    urls: [
    ],
    fallback: LOCAL_FALLBACKS.pavBhaji,
  },
  dabeli: {
    urls: [
      LOCAL_FALLBACKS.pavBhaji,
    ],
    fallback: LOCAL_FALLBACKS.pavBhaji,
  },
  vadaPav: {
    urls: [
      LOCAL_FALLBACKS.pavBhaji,
    ],
    fallback: LOCAL_FALLBACKS.pavBhaji,
  },
  sproutsChaat: {
    urls: [
      LOCAL_FALLBACKS.healthyBowl,
      pexels(15059057),
    ],
    fallback: LOCAL_FALLBACKS.healthyBowl,
  },
  gulabJamun: {
    urls: [
      pexels(15014918),
      pexels(30577321),
      pexels(7406888),
    ],
    fallback: LOCAL_FALLBACKS.healthyBowl,
  },
  rasmalai: {
    urls: [
      pexels(36460898),
      pexels(35921862),
      pexels(30577321),
    ],
    fallback: LOCAL_FALLBACKS.healthyBowl,
  },
  brownie: {
    urls: [
      pexels(15014918),
      pexels(30577321),
    ],
    fallback: LOCAL_FALLBACKS.healthyBowl,
  },
  fruitCustard: {
    urls: [
      pexels(36460898),
      pexels(35921862),
    ],
    fallback: LOCAL_FALLBACKS.healthyBowl,
  },
  peanutChikki: {
    urls: [
      pexels(15014918),
      pexels(30577321),
    ],
    fallback: LOCAL_FALLBACKS.healthyBowl,
  },
  healthyBowl: {
    urls: [
      LOCAL_FALLBACKS.healthyBowl,
      pexels(15059057),
    ],
    fallback: LOCAL_FALLBACKS.healthyBowl,
  },
  milletKhichdi: {
    urls: [
      pexels(37182513),
      LOCAL_FALLBACKS.healthyBowl,
    ],
    fallback: LOCAL_FALLBACKS.healthyBowl,
  },
};

export const DISH_KEY_BY_BASE = {
  "aloo paratha": "alooParatha",
  "bhel puri": "bhelPuri",
  "butter chicken": "butterChicken",
  "chettinad chicken": "chettinadChicken",
  "chicken kathi roll": "kathiRoll",
  "chilli paneer": "chilliPaneer",
  "chocolate brownie": "brownie",
  "chole bhature": "choleBhature",
  "crab masala": "crabMasala",
  "dabeli": "dabeli",
  "dal makhani": "dalMakhani",
  "egg biryani": "eggBiryani",
  "egg fried rice": "eggFriedRice",
  "fish fry": "fishFry",
  "fruit custard": "fruitCustard",
  "grilled chicken bowl": "healthyBowl",
  "gulab jamun": "gulabJamun",
  "hyderabadi chicken biryani": "chickenBiryani",
  "idli sambar": "idliSambar",
  "jeera rice": "ricePlain",
  "kadai paneer": "kadaiPaneer",
  "kung pao chicken": "kungPaoChicken",
  "lemon rice": "ricePlain",
  "masala dosa": "masalaDosa",
  "medu vada": "meduVada",
  "millet khichdi": "milletKhichdi",
  "mutton biryani": "muttonBiryani",
  "mysore masala dosa": "mysoreDosa",
  "paneer biryani": "paneerBiryani",
  "paneer butter masala": "paneerButterMasala",
  "paneer tikka salad": "healthyBowl",
  "pani puri": "paniPuri",
  "pav bhaji": "pavBhaji",
  "peanut chikki": "peanutChikki",
  "prawn curry": "prawnCurry",
  "quinoa salad": "healthyBowl",
  "rasmalai": "rasmalai",
  "rava upma": "ravaUpma",
  "rogan josh": "roganJosh",
  "schezwan fried rice": "schezwanFriedRice",
  "sprouts chaat": "sproutsChaat",
  "vada pav": "vadaPav",
  "veg dum biryani": "vegBiryani",
  "veg hakka noodles": "hakkaNoodles",
  "veg manchurian": "vegManchurian",
  "veg thali": "vegThali",
};

const CUISINE_POOLS = {
  Biryani: {
    urls: [
      LOCAL_FALLBACKS.biryani,
      pexels(28674660),
      pexels(32825907),
      pexels(9738983),
      pexels(9609859),
      pexels(37303308),
    ],
    fallback: LOCAL_FALLBACKS.biryani,
  },
  Chinese: {
    urls: [pexels(39359499), pexels(29631468), pexels(34683317), pexels(35071824)],
    fallback: LOCAL_FALLBACKS.pavBhaji,
  },
  Desserts: {
    urls: [pexels(15014918), pexels(33312981), pexels(13040266), pexels(14090812)],
    fallback: LOCAL_FALLBACKS.healthyBowl,
  },
  Healthy: {
    urls: [LOCAL_FALLBACKS.healthyBowl, pexels(4768994), pexels(5192435)],
    fallback: LOCAL_FALLBACKS.healthyBowl,
  },
  "North Indian": {
    urls: [LOCAL_FALLBACKS.butterChicken, pexels(9609838), pexels(37182513), pexels(8148149)],
    fallback: LOCAL_FALLBACKS.butterChicken,
  },
  Seafood: {
    urls: [pexels(12561892), pexels(4870472), pexels(37316378), pexels(36608306)],
    fallback: LOCAL_FALLBACKS.butterChicken,
  },
  "South Indian": {
    urls: [
      LOCAL_FALLBACKS.idliSambar,
      "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80",
      pexels(20408455),
      pexels(20408458),
    ],
    fallback: LOCAL_FALLBACKS.idliSambar,
  },
  "Street Food": {
    urls: [LOCAL_FALLBACKS.pavBhaji, pexels(13063312), pexels(17433353), pexels(35213277)],
    fallback: LOCAL_FALLBACKS.pavBhaji,
  },
};

export const CUISINE_TONE = {
  Biryani: "#c85d2e",
  Chinese: "#b93d2b",
  Desserts: "#a0663d",
  Healthy: "#4c7a49",
  "North Indian": "#c96228",
  Seafood: "#2a7178",
  "South Indian": "#9e6b21",
  "Street Food": "#b34d34",
};

function hashString(input = "") {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function normalizeDishName(name = "") {
  return name.replace(/\s*\([^)]*\)\s*/g, "").trim().toLowerCase();
}

function resolveDishKey(dish) {
  const rawName = typeof dish === "string" ? dish : dish?.name || "";
  const base = normalizeDishName(rawName);

  if (DISH_KEY_BY_BASE[base]) return DISH_KEY_BY_BASE[base];

  if (base.includes("mutton") && base.includes("biryani")) return "muttonBiryani";
  if (base.includes("egg") && base.includes("biryani")) return "eggBiryani";
  if (base.includes("paneer") && base.includes("biryani")) return "paneerBiryani";
  if (base.includes("veg") && base.includes("biryani")) return "vegBiryani";
  if (base.includes("biryani")) return "chickenBiryani";
  if (base.includes("mysore") && base.includes("dosa")) return "mysoreDosa";
  if (base.includes("dosa")) return "masalaDosa";
  if (base.includes("vada") && !base.includes("pav")) return "meduVada";
  if (base.includes("upma")) return "ravaUpma";
  if (base.includes("idli")) return "idliSambar";
  if (base.includes("noodle")) return "hakkaNoodles";
  if (base.includes("schezwan")) return "schezwanFriedRice";
  if (base.includes("egg") && base.includes("rice")) return "eggFriedRice";
  if (base.includes("rice")) return "ricePlain";
  if (base.includes("manchurian")) return "vegManchurian";
  if (base.includes("chilli") || base.includes("kung pao")) return "chilliPaneer";
  if (base.includes("brownie")) return "brownie";
  if (base.includes("custard")) return "fruitCustard";
  if (base.includes("rasmalai")) return "rasmalai";
  if (base.includes("chikki")) return "peanutChikki";
  if (base.includes("jamun") || base.includes("sweet")) return "gulabJamun";
  if (base.includes("fish")) return "fishFry";
  if (base.includes("crab")) return "crabMasala";
  if (base.includes("prawn")) return "prawnCurry";
  if (base.includes("khichdi")) return "milletKhichdi";
  if (base.includes("salad") || base.includes("quinoa") || base.includes("bowl")) return "healthyBowl";
  if (base.includes("roll")) return "kathiRoll";
  if (base.includes("bhel")) return "bhelPuri";
  if (base.includes("dabeli")) return "dabeli";
  if (base.includes("vada pav")) return "vadaPav";
  if (base.includes("chaat")) return "sproutsChaat";
  if (base.includes("puri")) return "paniPuri";
  if (base.includes("bhature")) return "choleBhature";
  if (base.includes("pav")) return "pavBhaji";
  if (base.includes("dal")) return "dalMakhani";
  if (base.includes("kadai")) return "kadaiPaneer";
  if (base.includes("paneer")) return "paneerButterMasala";
  if (base.includes("rogan")) return "roganJosh";
  if (base.includes("chettinad")) return "chettinadChicken";
  if (base.includes("chicken")) return "butterChicken";
  if (base.includes("paratha")) return "alooParatha";
  if (base.includes("thali")) return "vegThali";

  return "chickenBiryani";
}

export function getDishPhoto(dish) {
  const normalizedName = normalizeDishName(dish?.name || "");
  const src = DISH_PHOTO_BY_NAME[normalizedName] || LOCAL_FALLBACKS.biryani;
  return {
    src: getLocalImageUrl(src),
    fallback: getLocalImageUrl(LOCAL_FALLBACKS.biryani),
  };
}

export function getDishImage(dish) {
  return getDishPhoto(dish).src;
}

export function getRestaurantPhoto(restaurant) {
  const pool = (restaurant && CUISINE_POOLS[restaurant.cuisine]) || CUISINE_POOLS.Biryani;
  const seed = restaurant ? `${restaurant.id || ""}-${restaurant.name || ""}` : "";
  const index = hashString(seed) % pool.urls.length;
  return {
    src: getLocalImageUrl(pool.urls[index]),
    fallback: getLocalImageUrl(pool.fallback),
  };
}

export function getRestaurantImage(restaurant) {
  return getRestaurantPhoto(restaurant).src;
}

export function getCuisineTone(cuisine) {
  return CUISINE_TONE[cuisine] || "#18352b";
}

export function handleImageFallback(fallbackSrc) {
  return (event) => {
    const img = event.currentTarget;
    if (img.dataset.fallbackApplied === "true") return;
    img.dataset.fallbackApplied = "true";
    img.src = getLocalImageUrl(fallbackSrc || LOCAL_FALLBACKS.biryani);
  };
}
