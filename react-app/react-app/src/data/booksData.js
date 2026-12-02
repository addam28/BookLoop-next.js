// src/data/booksData.js
// Sample data for BookLoop React.js Application

export const categoriesData = [
  {
    id: "programming",
    name: "Programming",
    slug: "programming",
    iconName: "Code2",
    description: "Web dev, Python, Java, Data Structures & Algorithms",
    bookCount: 42,
    gradient: "from-blue-600 to-indigo-700",
    bgLight: "bg-blue-50 text-blue-700 border-blue-200"
  },
  {
    id: "fiction",
    name: "Fiction",
    slug: "fiction",
    iconName: "BookOpen",
    description: "Bestselling novels, thrillers, classics & fantasy",
    bookCount: 56,
    gradient: "from-emerald-600 to-teal-700",
    bgLight: "bg-emerald-50 text-emerald-700 border-emerald-200"
  },
  {
    id: "science",
    name: "Science",
    slug: "science",
    iconName: "Atom",
    description: "Physics, Chemistry, Biology, Astronomy & Research",
    bookCount: 28,
    gradient: "from-purple-600 to-violet-700",
    bgLight: "bg-purple-50 text-purple-700 border-purple-200"
  },
  {
    id: "self-development",
    name: "Self Development",
    slug: "self-development",
    iconName: "TrendingUp",
    description: "Productivity, mindset, finance, habits & leadership",
    bookCount: 35,
    gradient: "from-amber-600 to-orange-700",
    bgLight: "bg-amber-50 text-amber-700 border-amber-200"
  },
  {
    id: "competitive-exams",
    name: "Competitive Exams",
    slug: "competitive-exams",
    iconName: "GraduationCap",
    description: "GATE, JEE, UPSC, CAT & semester exam preparation",
    bookCount: 49,
    gradient: "from-rose-600 to-pink-700",
    bgLight: "bg-rose-50 text-rose-700 border-rose-200"
  }
];

export const academicCategories = [
  { id: "programming", name: "Programming" },
  { id: "computer-science", name: "Computer Science" },
  { id: "dsa", name: "Data Structures & Algorithms" },
  { id: "systems-networks", name: "Operating Systems & Networks" },
  { id: "web-mobile-dev", name: "Web & App Development" },
  { id: "ai-data-science", name: "AI & Data Science" },
  { id: "engineering", name: "Engineering" },
  { id: "mathematics", name: "Mathematics" },
  { id: "science", name: "Science" },
  { id: "physics-chemistry", name: "Physics & Chemistry" },
  { id: "medical-biology", name: "Medical & Biology" },
  { id: "commerce-finance", name: "Commerce & Finance" },
  { id: "management-mba", name: "Management & MBA" },
  { id: "competitive-exams", name: "Competitive Exams" },
  { id: "self-development", name: "Self Development" },
  { id: "fiction", name: "Fiction" },
  { id: "literature-humanities", name: "Literature & Humanities" }
];

export const featuredBooksData = [
  {
    id: "b1",
    ownerId: "usr-1",
    sellerId: "usr-1",
    title: "Clean Code: A Handbook of Agile Software Craftsmanship",
    author: "Robert C. Martin",
    category: "Programming",
    condition: "Like New",
    price: 499,
    originalPrice: 899,
    discount: "45% OFF",
    rating: 4.8,
    reviewsCount: 124,
    exchangeAvailable: true,
    coverImage: "https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&q=80&w=600",
    seller: {
      id: "usr-1",
      name: "Aman Sharma",
      campus: "Main Campus, Sem 6",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150"
    },
    isbn: "978-0132350884",
    description: "Even bad code can function. But if code isn't clean, it can bring a development organization to its knees. Must read for every CS student."
  },
  {
    id: "b2",
    ownerId: "usr-2",
    sellerId: "usr-2",
    title: "Atomic Habits: An Easy & Proven Way to Build Good Habits",
    author: "James Clear",
    category: "Self Development",
    condition: "Good",
    price: 299,
    originalPrice: 599,
    discount: "50% OFF",
    rating: 4.9,
    reviewsCount: 310,
    exchangeAvailable: true,
    coverImage: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600",
    seller: {
      id: "usr-2",
      name: "Priya Patel",
      campus: "Hostel Block B, Sem 4",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150"
    },
    isbn: "978-0735211292",
    description: "No matter your goals, Atomic Habits offers a proven framework for improving every day. In excellent condition with minimal pencil marks."
  },
  {
    id: "b3",
    title: "The Midnight Library",
    author: "Matt Haig",
    category: "Fiction",
    condition: "Like New",
    price: 249,
    originalPrice: 499,
    discount: "50% OFF",
    rating: 4.6,
    reviewsCount: 88,
    exchangeAvailable: false,
    coverImage: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600",
    seller: {
      name: "Rohan Verma",
      campus: "Dept of English, Sem 8",
      avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=150"
    },
    isbn: "978-0525559474",
    description: "Between life and death there is a library, and within that library, the shelves go on forever. Enchanting bestseller."
  },
  {
    id: "b4",
    title: "Brief Answers to the Big Questions",
    author: "Stephen Hawking",
    category: "Science",
    condition: "Good",
    price: 320,
    originalPrice: 650,
    discount: "51% OFF",
    rating: 4.7,
    reviewsCount: 65,
    exchangeAvailable: true,
    coverImage: "https://images.unsplash.com/photo-1507842229451-772379980ee0?auto=format&fit=crop&q=80&w=600",
    seller: {
      name: "Dr. Neha Kulkarni",
      campus: "Science Faculty Staff",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=150"
    },
    isbn: "978-1984819192",
    description: "The world-famous cosmologist and author of A Brief History of Time leaves us with his final thoughts on the universe's biggest questions."
  },
  {
    id: "b5",
    title: "GATE Computer Science & IT Topic-wise Solved Papers",
    author: "Made Easy Editorial Board",
    category: "Competitive Exams",
    condition: "Acceptable",
    price: 390,
    originalPrice: 950,
    discount: "59% OFF",
    rating: 4.5,
    reviewsCount: 142,
    exchangeAvailable: true,
    coverImage: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=600",
    seller: {
      name: "Karan Mehta",
      campus: "M.Tech CSE, Sem 2",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150"
    },
    isbn: "978-9351449331",
    description: "32 years of GATE questions topic-wise with detailed step-by-step explanations. Helpful formulas underlined in yellow highlighter."
  },
  {
    id: "b6",
    title: "Introduction to Algorithms (CLRS 3rd Edition)",
    author: "Thomas H. Cormen, Charles E. Leiserson",
    category: "Programming",
    condition: "Good",
    price: 680,
    originalPrice: 1400,
    discount: "51% OFF",
    rating: 4.9,
    reviewsCount: 220,
    exchangeAvailable: true,
    coverImage: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600",
    seller: {
      name: "Ananya Roy",
      campus: "CSE Dept, Sem 6",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"
    },
    isbn: "978-0262033848",
    description: "The bible of algorithms. Hardbound copy, all pages intact, binding is sturdy. Perfect for DSA coursework and technical interviews."
  },
  {
    id: "b7",
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    category: "Self Development",
    condition: "Like New",
    price: 340,
    originalPrice: 699,
    discount: "51% OFF",
    rating: 4.7,
    reviewsCount: 180,
    exchangeAvailable: false,
    coverImage: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&q=80&w=600",
    seller: {
      name: "Siddharth Jain",
      campus: "Economics Dept, Sem 4",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150"
    },
    isbn: "978-0374533557",
    description: "Nobel laureate Daniel Kahneman explains the two systems that drive the way we think: System 1 (fast/intuitive) and System 2 (slow/deliberate)."
  },
  {
    id: "b8",
    title: "Cosmos",
    author: "Carl Sagan",
    category: "Science",
    condition: "Like New",
    price: 380,
    originalPrice: 799,
    discount: "52% OFF",
    rating: 4.9,
    reviewsCount: 95,
    exchangeAvailable: true,
    coverImage: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&q=80&w=600",
    seller: {
      name: "Ritu Singhal",
      campus: "Physics Dept, Sem 8",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150"
    },
    isbn: "978-0345539434",
    description: "A personal voyage exploring 15 billion years of cosmic evolution and the development of science and civilization."
  },
  {
    id: "b9",
    title: "JavaScript: The Definitive Guide (7th Edition)",
    author: "David Flanagan",
    category: "Programming",
    condition: "Like New",
    price: 520,
    originalPrice: 1150,
    discount: "55% OFF",
    rating: 4.8,
    reviewsCount: 115,
    exchangeAvailable: true,
    coverImage: "https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?auto=format&fit=crop&q=80&w=600",
    seller: {
      name: "Vikram Malhotra",
      campus: "IT Dept, Sem 6",
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150"
    },
    isbn: "978-1491952023",
    description: "Master modern ECMAScript, closures, asynchronous JavaScript, and the browser DOM with this comprehensive handbook."
  },
  {
    id: "b10",
    title: "The Alchemist",
    author: "Paulo Coelho",
    category: "Fiction",
    condition: "Good",
    price: 180,
    originalPrice: 399,
    discount: "55% OFF",
    rating: 4.7,
    reviewsCount: 420,
    exchangeAvailable: true,
    coverImage: "https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&q=80&w=600",
    seller: {
      name: "Tanvi Saxena",
      campus: "Arts Faculty, Sem 3",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150"
    },
    isbn: "978-0062315007",
    description: "An inspiring fable about Santiago, an Andalusian shepherd boy who yearns to travel in search of a worldly treasure."
  },
  {
    id: "b11",
    title: "Concepts of Physics (Vol 1 & 2)",
    author: "Dr. H.C. Verma",
    category: "Science",
    condition: "Acceptable",
    price: 310,
    originalPrice: 750,
    discount: "58% OFF",
    rating: 4.9,
    reviewsCount: 540,
    exchangeAvailable: false,
    coverImage: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=600",
    seller: {
      name: "Rahul Tiwari",
      campus: "Mechanical Engg, Sem 4",
      avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=150"
    },
    isbn: "978-8177091878",
    description: "The gold standard for understanding mechanics, thermodynamics, and optics with crystal clear conceptual problem sets."
  },
  {
    id: "b12",
    title: "Quantitative Aptitude for Competitive Examinations",
    author: "Dr. R.S. Aggarwal",
    category: "Competitive Exams",
    condition: "Good",
    price: 360,
    originalPrice: 795,
    discount: "54% OFF",
    rating: 4.6,
    reviewsCount: 380,
    exchangeAvailable: true,
    coverImage: "https://images.unsplash.com/photo-1491841573634-28140fc7ced7?auto=format&fit=crop&q=80&w=600",
    seller: {
      name: "Deepak Choudhary",
      campus: "MBA Dept, Sem 2",
      avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=150"
    },
    isbn: "978-9352534029",
    description: "Essential guide for CAT, Bank PO, SSC, and campus placement aptitude tests. Complete with shortcut tricks and mock tests."
  },
  {
    id: "b13",
    title: "Deep Work: Rules for Focused Success in a Distracted World",
    author: "Cal Newport",
    category: "Self Development",
    condition: "Like New",
    price: 330,
    originalPrice: 650,
    discount: "49% OFF",
    rating: 4.8,
    reviewsCount: 160,
    exchangeAvailable: true,
    coverImage: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=600",
    seller: {
      name: "Shruti Sen",
      campus: "Library Club, Sem 5",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"
    },
    isbn: "978-1455586691",
    description: "Georgetown professor Cal Newport argues that the ability to focus without distraction is becoming a superpower in modern times."
  },
  {
    id: "b14",
    title: "Operating System Concepts (10th Dinosaur Edition)",
    author: "Abraham Silberschatz, Peter B. Galvin",
    category: "Programming",
    condition: "Good",
    price: 610,
    originalPrice: 1250,
    discount: "51% OFF",
    rating: 4.7,
    reviewsCount: 190,
    exchangeAvailable: true,
    coverImage: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=600",
    seller: {
      name: "Arjun Nambiar",
      campus: "CS Hostel Block C, Sem 5",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150"
    },
    isbn: "978-1119800361",
    description: "Classic OS textbook covering concurrency, virtualization, memory management, scheduling algorithms, and Linux kernel internals."
  }
];

export const howItWorksSteps = [
  {
    step: "01",
    title: "Browse or Search",
    description: "Search by course, semester, book title, author, or ISBN to find verified pre-loved books from students on your campus.",
    iconName: "Search",
    highlight: "Smart filters & campus-wide listings"
  },
  {
    step: "02",
    title: "Buy, Sell or Exchange",
    description: "Purchase at up to 70% off retail, list your old semester textbooks in 60 seconds, or initiate a barter book exchange.",
    iconName: "Repeat",
    highlight: "Zero middleman fees"
  },
  {
    step: "03",
    title: "Campus Handover or Delivery",
    description: "Coordinate a quick, safe physical handover at campus landmarks (library, cafeteria, hostel gate) or track demo deliveries.",
    iconName: "MapPin",
    highlight: "Safe student-to-student meetups"
  },
  {
    step: "04",
    title: "Keep the Knowledge Flowing",
    description: "Earn cash back on your spent textbooks, reduce paper waste, and help juniors access affordable study material.",
    iconName: "Sparkles",
    highlight: "Eco-friendly circular economy"
  }
];

export const statsData = [
  { label: "Active Campus Readers", value: "3,500+" },
  { label: "Books Re-circulated", value: "12,400+" },
  { label: "Average Student Savings", value: "65%" },
  { label: "Campus Exchange Circles", value: "24+" }
];
