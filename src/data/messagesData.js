// Seed conversation threads for BookLoop campus messaging
export const initialConversations = [
  {
    id: "conv-1",
    user: {
      name: "Sneha Patel",
      role: "Buyer",
      dept: "IT 3rd Year",
      college: "NIT Surat",
      avatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120",
      online: true,
      phone: "+91 98765 12340",
    },
    book: {
      title: "Introduction to Algorithms (CLRS)",
      price: 650,
      condition: "Like New",
      coverImage:
        "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&q=80&w=300",
    },
    unread: 1,
    messages: [
      {
        id: "m1",
        senderRole: "Buyer",
        senderName: "Sneha Patel",
        text: "Hi Aarav! Is your CLRS Algorithms textbook still available for purchase?",
        time: "10:15 AM",
        date: "Today",
      },
      {
        id: "m2",
        senderRole: "Seller",
        senderName: "You",
        text: "Yes Sneha, it is available! Condition is Like New with zero pencil marks and all appendix pages intact.",
        time: "10:18 AM",
        date: "Today",
      },
      {
        id: "m3",
        senderRole: "Buyer",
        senderName: "Sneha Patel",
        text: "Awesome! Can we meet at the Central Library Lawn tomorrow around 3:00 PM for the handover?",
        time: "10:20 AM",
        date: "Today",
      },
    ],
  },
  {
    id: "conv-2",
    user: {
      name: "Rohan Verma",
      role: "Buyer",
      dept: "Mech 2nd Year",
      college: "IIT Roorkee",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120",
      online: false,
      phone: "+91 98111 23456",
    },
    book: {
      title: "Clean Code: Agile Software Craftsmanship",
      price: 499,
      condition: "Good",
      coverImage:
        "https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&q=80&w=300",
    },
    unread: 0,
    messages: [
      {
        id: "m4",
        senderRole: "Seller",
        senderName: "You",
        text: "Hey Rohan, sent over the meetup location for Clean Code.",
        time: "Yesterday 4:45 PM",
        date: "Yesterday",
      },
      {
        id: "m5",
        senderRole: "Buyer",
        senderName: "Rohan Verma",
        text: "Thanks for the deal yesterday! The book was in excellent condition. Really helped for my campus placement prep 🙏",
        time: "Yesterday 5:05 PM",
        date: "Yesterday",
      },
      {
        id: "m6",
        senderRole: "Seller",
        senderName: "You",
        text: "Glad to help! Happy coding and best of luck with your interviews! 📚",
        time: "Yesterday 5:10 PM",
        date: "Yesterday",
      },
    ],
  },
  {
    id: "conv-3",
    user: {
      name: "Prof. Arvind Sen",
      role: "Seller",
      dept: "CS Faculty & Research",
      college: "Delhi Technological University",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120",
      online: true,
      phone: "+91 99000 88776",
    },
    book: {
      title: "Python Crash Course: Hands-on Project Guide",
      price: 340,
      condition: "Acceptable",
      coverImage:
        "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=300",
    },
    unread: 2,
    messages: [
      {
        id: "m7",
        senderRole: "Seller",
        senderName: "Prof. Arvind Sen",
        text: "Hello Aarav! I saw your inquiry regarding the Python Crash Course reference copy.",
        time: "11:30 AM",
        date: "2 days ago",
      },
      {
        id: "m8",
        senderRole: "Seller",
        senderName: "Prof. Arvind Sen",
        text: "You can collect it from CS Lab 3 during office hours (2 PM - 4 PM). Price is ₹340 via UPI or cash.",
        time: "11:32 AM",
        date: "2 days ago",
      },
    ],
  },
  {
    id: "conv-4",
    user: {
      name: "Priya Nair",
      role: "Buyer",
      dept: "ECE Final Year",
      college: "BITS Pilani",
      avatar:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120",
      online: false,
      phone: "+91 97777 55443",
    },
    book: {
      title: "Operating System Concepts (Silberschatz)",
      price: 520,
      condition: "Like New",
      coverImage:
        "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=300",
    },
    unread: 0,
    messages: [
      {
        id: "m10",
        senderRole: "Seller",
        senderName: "You",
        text: "Hey Priya, I can meet at North Canteen this Thursday afternoon for the Operating Systems book exchange.",
        time: "3 days ago",
        date: "3 days ago",
      },
      {
        id: "m11",
        senderRole: "Buyer",
        senderName: "Priya Nair",
        text: "Great! Let's swap at the campus North Canteen table #2 this Thursday. 🤝",
        time: "3 days ago",
        date: "3 days ago",
      },
    ],
  },
];
