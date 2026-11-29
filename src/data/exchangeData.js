// Initial sample exchange requests for BookLoop Book Exchange

export const initialExchangeRequests = [
  {
    id: "EX-101",
    requestedBook: {
      id: "book-1",
      title: "Introduction to Algorithms (CLRS 3rd Ed)",
      coverImage:
        "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600",
      ownerName: "Aarav Sharma",
      condition: "Like New",
      exchangePreference: "Operating Systems by Silberschatz or Computer Networks by Tanenbaum",
    },
    offeredBook: {
      id: "offered-1",
      title: "Operating System Concepts (10th Ed)",
      author: "Silberschatz, Galvin",
      coverImage:
        "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=600",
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
        "https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&q=80&w=600",
      ownerName: "Aarav Sharma",
      condition: "Like New",
      exchangePreference: "Design Patterns (GoF) or Refactoring by Martin Fowler",
    },
    offeredBook: {
      id: "offered-2",
      title: "Design Patterns: Elements of Reusable Object-Oriented Software",
      author: "Erich Gamma, Richard Helm",
      coverImage:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=600",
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
