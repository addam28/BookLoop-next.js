// Initial sample exchange requests for BookLoop Book Exchange

export const initialExchangeRequests = [
  {
    id: "EX-101",
    requestedBook: {
      id: "book-1",
      title: "Introduction to Algorithms (CLRS 3rd Ed)",
      coverImage:
        "https://covers.openlibrary.org/b/isbn/9780262033848-L.jpg",
      ownerName: "Aarav Sharma",
      condition: "Like New",
      exchangePreference: "Operating Systems by Silberschatz or Computer Networks by Tanenbaum",
    },
    offeredBook: {
      id: "offered-1",
      title: "Operating System Concepts (10th Ed)",
      author: "Silberschatz, Galvin",
      coverImage:
        "https://images.unsplash.com/photo-1642952469120-eed4b65104be?auto=format&fit=crop&q=80&w=700",
      condition: "Good",
    },
    senderName: "Devansh Gupta",
    senderCollege: "Delhi Technological University (DTU)",
    senderDept: "Civil 2nd Year",
    senderPhone: "+91 98111 23456",
    senderAvatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120",
    message:
      "Hey Aarav! I have the 10th edition dinosaur book in great condition. Would love to swap for your CLRS Algorithms copy for this semester.",
    status: "Pending", // 'Pending' | 'Accepted' | 'Rejected'
    date: "15 Nov 2026, 02:40 PM",
    meetupLocation: "Central Library Fountain or North Canteen",
  },
  {
    id: "EX-102",
    requestedBook: {
      id: "book-2",
      title: "Clean Code: Agile Software Craftsmanship",
      coverImage:
        "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg",
      ownerName: "Aarav Sharma",
      condition: "Like New",
      exchangePreference: "Design Patterns (GoF) or Refactoring by Martin Fowler",
    },
    offeredBook: {
      id: "offered-2",
      title: "Design Patterns: Elements of Reusable Object-Oriented Software",
      author: "Erich Gamma, Richard Helm",
      coverImage:
        "https://images.unsplash.com/photo-1672309558498-cfcc89afff25?auto=format&fit=crop&q=80&w=700",
      condition: "Like New",
    },
    senderName: "Priya Nair",
    senderCollege: "Delhi Technological University (DTU)",
    senderDept: "Information Science Final Year",
    senderPhone: "+91 98765 43210",
    senderAvatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120",
    message:
      "Hi! My GoF book is barely touched. Let me know if you are open to swapping at the CS Department Courtyard.",
    status: "Accepted",
    date: "14 Nov 2026, 11:20 AM",
    meetupLocation: "CS Department Courtyard",
  },
];
