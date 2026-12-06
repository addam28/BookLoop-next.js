// Authentic, visually verified physical book photography resolver.
// Never replaces seller-uploaded device photos or custom book-specific URLs.

export const BOOK_FALLBACK_IMAGE = "/images/book-fallback.jpg";

// Old generic stock URLs previously reused across many unrelated listings
const GENERIC_PLACEHOLDER_URLS = new Set([
  "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c",
  "https://images.unsplash.com/photo-1532012164546-f432f2e3777a",
  "https://images.unsplash.com/photo-1532012164546-f432f2e3777f",
  "https://images.unsplash.com/photo-1512820790803-83ca734da794",
  "https://images.unsplash.com/photo-1507842229451-772379980ee0",
  "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5",
  "https://images.unsplash.com/photo-1509228468518-180dd4864904",
  "https://images.unsplash.com/photo-1497633762265-9d179a990aa6",
  "https://images.unsplash.com/photo-1457369804613-52c61a468e7d",
  "https://images.unsplash.com/photo-1476275466078-4007374efbbe",
  "https://images.unsplash.com/photo-1495446815901-a7297e633e8d",
  "https://images.unsplash.com/photo-1463320726281-696a485928c7",
  "https://images.unsplash.com/photo-1543002588-bfa74002ed7e",
]);

export const VERIFIED_BOOK_PHOTOS = {
  cleanCodeDesk:
    "https://images.unsplash.com/photo-1672309558498-cfcc89afff25?auto=format&fit=crop&q=80&w=700",
  pythonTextbook:
    "https://images.unsplash.com/photo-1573496528681-9b0f4fb0c660?auto=format&fit=crop&q=80&w=700",
  csDiagramPages:
    "https://images.unsplash.com/photo-1642952469120-eed4b65104be?auto=format&fit=crop&q=80&w=700",
  computationalShelf:
    "https://images.unsplash.com/photo-1732304719975-1205d9a1c113?auto=format&fit=crop&q=80&w=700",
  mathPhysicsPage:
    "https://images.unsplash.com/photo-1754304342359-be5a8901e198?auto=format&fit=crop&q=80&w=700",
  chemistryTextbook:
    "https://images.unsplash.com/photo-1758876569703-ea9b21463691?auto=format&fit=crop&q=80&w=700",
  engineeringDeskCalc:
    "https://images.unsplash.com/photo-1761546571631-a4d61b55cd2f?auto=format&fit=crop&q=80&w=700",
  electronicsBlueprint:
    "https://images.unsplash.com/photo-1713557112617-e12d67bddc3a?auto=format&fit=crop&q=80&w=700",
  textbookStacks:
    "https://images.unsplash.com/photo-1732304722020-be33345c00c3?auto=format&fit=crop&q=80&w=700",
  usedBooksTable:
    "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=700",
  studyTableNotebook:
    "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&q=80&w=700",
  woodenStackNovels:
    "https://images.unsplash.com/photo-1682286745619-943c15e87fd5?auto=format&fit=crop&q=80&w=700",
  wornPaperbacks:
    "https://images.unsplash.com/photo-1532543307581-8b01a7ff954f?auto=format&fit=crop&q=80&w=700",
  classicShelf:
    "https://images.unsplash.com/photo-1550399105-c4db5fb85c18?auto=format&fit=crop&q=80&w=700",
  bookSpinesRow:
    "https://images.unsplash.com/photo-1485322551133-3a4c27a9d925?auto=format&fit=crop&q=80&w=700",
  campusLibrary:
    "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&q=80&w=900",
};

const KNOWN_ISBN_COVERS = {
  "9780132350884": "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg",
  "9780262033848": "https://covers.openlibrary.org/b/isbn/9780262033848-L.jpg",
  "9780735211292": "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
  "9780131103627": "https://covers.openlibrary.org/b/isbn/9780131103627-L.jpg",
  "9780062316097": "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",
  "9780143452126": "https://covers.openlibrary.org/b/isbn/9780143452126-L.jpg",
  "9780078022159": "https://covers.openlibrary.org/b/isbn/9780078022159-L.jpg",
  "9781718502703": "https://covers.openlibrary.org/b/isbn/9781718502703-L.jpg",
  "9781119456339": "https://covers.openlibrary.org/b/isbn/9781119456339-L.jpg",
  "9780133594140": "https://covers.openlibrary.org/b/isbn/9780133594140-L.jpg",
  "9781449373320": "https://covers.openlibrary.org/b/isbn/9781449373320-L.jpg",
  "9780134685991": "https://covers.openlibrary.org/b/isbn/9780134685991-L.jpg",
  "9780596009205": "https://covers.openlibrary.org/b/isbn/9780596009205-L.jpg",
  "9781617292231": "https://covers.openlibrary.org/b/isbn/9781617292231-L.jpg",
  "9780321878960": "https://covers.openlibrary.org/b/isbn/9780321878960-L.jpg",
  "9783319110790": "https://covers.openlibrary.org/b/isbn/9783319110790-L.jpg",
  "9781118230718": "https://covers.openlibrary.org/b/isbn/9781118230718-L.jpg",
  "9780465023820": "https://covers.openlibrary.org/b/isbn/9780465023820-L.jpg",
  "9780199339136": "https://covers.openlibrary.org/b/isbn/9780199339136-L.jpg",
  "9780199270293": "https://covers.openlibrary.org/b/isbn/9780199270293-L.jpg",
  "9780804139298": "https://covers.openlibrary.org/b/isbn/9780804139298-L.jpg",
  "9781455586691": "https://covers.openlibrary.org/b/isbn/9781455586691-L.jpg",
  "9780984782857": "https://covers.openlibrary.org/b/isbn/9780984782857-L.jpg",
  "9780062315007": "https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg",
  "9781612680194": "https://covers.openlibrary.org/b/isbn/9781612680194-L.jpg",
};

// Verified genuine covers & textbook photography across all core student disciplines
export const MARQUEE_BOOK_COVERS = [
  {
    key: "clrs",
    title: "Introduction to Algorithms (CLRS)",
    category: "Data Structures & Algorithms",
    coverImage: "https://covers.openlibrary.org/b/isbn/9780262033848-L.jpg",
  },
  {
    key: "clean-code",
    title: "Clean Code",
    category: "Programming",
    coverImage: "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg",
  },
  {
    key: "os-concepts",
    title: "Operating System Concepts",
    category: "Computer Science",
    coverImage: "https://covers.openlibrary.org/b/isbn/9781119456339-L.jpg",
  },
  {
    key: "halliday-physics",
    title: "Fundamentals of Physics",
    category: "Physics",
    coverImage: "https://covers.openlibrary.org/b/isbn/9781118230718-L.jpg",
  },
  {
    key: "python-crash",
    title: "Python Crash Course",
    category: "Java & Python",
    coverImage: "https://covers.openlibrary.org/b/isbn/9781718502703-L.jpg",
  },
  {
    key: "thomas-calculus",
    title: "Thomas' Calculus",
    category: "Mathematics",
    coverImage: "https://covers.openlibrary.org/b/isbn/9780321878960-L.jpg",
  },
  {
    key: "sedra-circuits",
    title: "Microelectronic Circuits",
    category: "Engineering",
    coverImage: "https://covers.openlibrary.org/b/isbn/9780199339136-L.jpg",
  },
  {
    key: "clayden-chemistry",
    title: "Organic Chemistry (Clayden)",
    category: "Chemistry",
    coverImage: "https://covers.openlibrary.org/b/isbn/9780199270293-L.jpg",
  },
  {
    key: "effective-java",
    title: "Effective Java",
    category: "Java & Python",
    coverImage: "https://covers.openlibrary.org/b/isbn/9780134685991-L.jpg",
  },
  {
    key: "psychology-money",
    title: "The Psychology of Money",
    category: "Business & Management",
    coverImage: "https://covers.openlibrary.org/b/isbn/9780143452126-L.jpg",
  },
  {
    key: "cracking-coding",
    title: "Cracking the Coding Interview",
    category: "Competitive Exams",
    coverImage: "https://covers.openlibrary.org/b/isbn/9780984782857-L.jpg",
  },
  {
    key: "kurose-networks",
    title: "Computer Networking",
    category: "Computer Science",
    coverImage: "https://covers.openlibrary.org/b/isbn/9780133594140-L.jpg",
  },
  {
    key: "dbms-korth",
    title: "Database System Concepts",
    category: "Computer Science",
    coverImage: "https://covers.openlibrary.org/b/isbn/9780078022159-L.jpg",
  },
  {
    key: "grokking-algo",
    title: "Grokking Algorithms",
    category: "Data Structures & Algorithms",
    coverImage: "https://covers.openlibrary.org/b/isbn/9781617292231-L.jpg",
  },
  {
    key: "linear-algebra",
    title: "Linear Algebra Done Right",
    category: "Mathematics",
    coverImage: "https://covers.openlibrary.org/b/isbn/9783319110790-L.jpg",
  },
  {
    key: "alchemist",
    title: "The Alchemist",
    category: "Fiction & Novels",
    coverImage: "https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg",
  },
  {
    key: "zero-to-one",
    title: "Zero to One",
    category: "Business & Management",
    coverImage: "https://covers.openlibrary.org/b/isbn/9780804139298-L.jpg",
  },
  {
    key: "sapiens",
    title: "Sapiens",
    category: "Non-Fiction",
    coverImage: "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",
  },
];

const CONFIGURED_IMAGE_HOSTS = [
  "images.unsplash.com",
  "m.media-amazon.com",
  "images-na.ssl-images-amazon.com",
  "covers.openlibrary.org",
  "openlibrary.org",
  "localhost",
];

export function isConfiguredNextImageHost(url) {
  if (!url || typeof url !== "string") return false;
  if (url.startsWith("/")) return true;
  try {
    const parsed = new URL(url);
    return (
      CONFIGURED_IMAGE_HOSTS.includes(parsed.hostname) ||
      parsed.hostname.endsWith(".onrender.com")
    );
  } catch {
    return false;
  }
}

const CATEGORY_PHOTO_POOLS = {
  programming: [
    VERIFIED_BOOK_PHOTOS.cleanCodeDesk,
    VERIFIED_BOOK_PHOTOS.pythonTextbook,
    VERIFIED_BOOK_PHOTOS.csDiagramPages,
    VERIFIED_BOOK_PHOTOS.computationalShelf,
  ],
  "computer-science": [
    VERIFIED_BOOK_PHOTOS.csDiagramPages,
    VERIFIED_BOOK_PHOTOS.computationalShelf,
    VERIFIED_BOOK_PHOTOS.cleanCodeDesk,
    VERIFIED_BOOK_PHOTOS.pythonTextbook,
  ],
  engineering: [
    VERIFIED_BOOK_PHOTOS.engineeringDeskCalc,
    VERIFIED_BOOK_PHOTOS.electronicsBlueprint,
    VERIFIED_BOOK_PHOTOS.mathPhysicsPage,
    VERIFIED_BOOK_PHOTOS.textbookStacks,
  ],
  "physics-and-chemistry": [
    VERIFIED_BOOK_PHOTOS.mathPhysicsPage,
    VERIFIED_BOOK_PHOTOS.chemistryTextbook,
    VERIFIED_BOOK_PHOTOS.engineeringDeskCalc,
  ],
  "competitive-exams": [
    VERIFIED_BOOK_PHOTOS.textbookStacks,
    VERIFIED_BOOK_PHOTOS.engineeringDeskCalc,
    VERIFIED_BOOK_PHOTOS.studyTableNotebook,
  ],
  "school-books": [
    VERIFIED_BOOK_PHOTOS.usedBooksTable,
    VERIFIED_BOOK_PHOTOS.studyTableNotebook,
    VERIFIED_BOOK_PHOTOS.mathPhysicsPage,
  ],
  fiction: [
    VERIFIED_BOOK_PHOTOS.woodenStackNovels,
    VERIFIED_BOOK_PHOTOS.wornPaperbacks,
    VERIFIED_BOOK_PHOTOS.classicShelf,
    VERIFIED_BOOK_PHOTOS.bookSpinesRow,
  ],
  "self-development": [
    VERIFIED_BOOK_PHOTOS.wornPaperbacks,
    VERIFIED_BOOK_PHOTOS.woodenStackNovels,
    VERIFIED_BOOK_PHOTOS.bookSpinesRow,
  ],
  "commerce-finance": [
    VERIFIED_BOOK_PHOTOS.textbookStacks,
    VERIFIED_BOOK_PHOTOS.studyTableNotebook,
    VERIFIED_BOOK_PHOTOS.woodenStackNovels,
  ],
};

function stableHash(str = "") {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function isGenericPlaceholderUrl(url) {
  if (!url || typeof url !== "string" || !url.trim()) return true;
  const trimmed = url.trim();
  if (trimmed.startsWith("/uploads/") || trimmed.includes("/uploads/books/") || trimmed.startsWith("data:image/")) {
    return false;
  }
  const baseUrl = trimmed.split("?")[0];
  return GENERIC_PLACEHOLDER_URLS.has(baseUrl);
}

export function resolveAuthenticBookPhoto({ title = "", category = "", isbn = "", seed = "" } = {}) {
  const cleanIsbn = String(isbn || "").replace(/[^0-9Xx]/g, "");
  if (cleanIsbn && KNOWN_ISBN_COVERS[cleanIsbn]) {
    return KNOWN_ISBN_COVERS[cleanIsbn];
  }

  const text = `${title} ${category}`.toLowerCase();
  if (text.includes("python")) return VERIFIED_BOOK_PHOTOS.pythonTextbook;
  if (text.includes("clean code") || text.includes("java") || text.includes("c++") || text.includes("c programming")) {
    return VERIFIED_BOOK_PHOTOS.cleanCodeDesk;
  }
  if (text.includes("algorithm") || text.includes("data structure") || text.includes("database")) {
    return VERIFIED_BOOK_PHOTOS.csDiagramPages;
  }
  if (text.includes("chemistry") || text.includes("organic")) {
    return VERIFIED_BOOK_PHOTOS.chemistryTextbook;
  }
  if (text.includes("physics") || text.includes("math") || text.includes("calculus") || text.includes("aptitude")) {
    return VERIFIED_BOOK_PHOTOS.mathPhysicsPage;
  }
  if (text.includes("electronic") || text.includes("circuit") || text.includes("mechanical") || text.includes("silicon")) {
    return VERIFIED_BOOK_PHOTOS.engineeringDeskCalc;
  }
  if (text.includes("sapiens") || text.includes("history") || text.includes("literature")) {
    return VERIFIED_BOOK_PHOTOS.classicShelf;
  }
  if (text.includes("atomic") || text.includes("habit") || text.includes("money") || text.includes("finance")) {
    return VERIFIED_BOOK_PHOTOS.wornPaperbacks;
  }

  const catSlug = String(category || "")
    .toLowerCase()
    .replace(/&/g, "")
    .replace(/\s+/g, "-")
    .replace(/--+/g, "-");

  const pool =
    CATEGORY_PHOTO_POOLS[catSlug] ||
    (catSlug.includes("physics") || catSlug.includes("science")
      ? CATEGORY_PHOTO_POOLS["physics-and-chemistry"]
      : catSlug.includes("commerce") || catSlug.includes("finance")
      ? CATEGORY_PHOTO_POOLS["commerce-finance"]
      : catSlug.includes("self")
      ? CATEGORY_PHOTO_POOLS["self-development"]
      : catSlug.includes("literature") || catSlug.includes("fiction")
      ? CATEGORY_PHOTO_POOLS.fiction
      : [
          VERIFIED_BOOK_PHOTOS.usedBooksTable,
          VERIFIED_BOOK_PHOTOS.textbookStacks,
          VERIFIED_BOOK_PHOTOS.studyTableNotebook,
          VERIFIED_BOOK_PHOTOS.bookSpinesRow,
        ]);

  const idx = stableHash(`${title}|${seed}`) % pool.length;
  return pool[idx];
}

export function resolveBookGallery(book = {}) {
  const existingUrl = book.image || book.coverImage || "";
  const rawGallery = Array.isArray(book.images) ? book.images.filter(Boolean) : [];
  const hasCustomPrimary = !isGenericPlaceholderUrl(existingUrl);
  const customGallery = rawGallery.filter((url) => !isGenericPlaceholderUrl(url));

  // Always preserve real seller-uploaded or book-specific URLs untouched
  if (hasCustomPrimary || customGallery.length > 0) {
    const combined = [
      hasCustomPrimary ? existingUrl : null,
      ...customGallery,
    ].filter(Boolean);
    const unique = [...new Set(combined)];
    return {
      primary: unique[0] || BOOK_FALLBACK_IMAGE,
      gallery: unique.length > 0 ? unique : [BOOK_FALLBACK_IMAGE],
    };
  }

  // Upgrade generic stock placeholders to realistic title/category-matched photographs
  const primary = resolveAuthenticBookPhoto({
    title: book.title,
    category: book.category,
    isbn: book.isbn || book.ISBN,
    seed: book._id || book.id || book.title,
  });

  return {
    primary,
    gallery: [primary],
  };
}

