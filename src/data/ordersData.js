// Initial sample order data for BookLoop Order Tracking

export const initialOrdersData = [
  {
    id: "ORD-8492",
    bookId: "book-2",
    title: "Clean Code: A Handbook of Agile Craftsmanship",
    bookName: "Clean Code: A Handbook of Agile Craftsmanship",
    author: "Robert C. Martin",
    coverImage: "https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&q=80&w=600",
    sellerName: "Priya Nair",
    sellerCollege: "Delhi Technological University (DTU)",
    sellerDept: "Information Science, 4th Year",
    sellerPhone: "+91 98765 43210",
    orderDate: "14 Nov 2026, 10:30 AM",
    totalPrice: 499,
    price: 499,
    originalPrice: 999,
    discount: "50% OFF",
    deliveryFee: 0,
    paymentMethod: "UPI (Google Pay)",
    transactionId: "TXN-948201948",
    meetupLocation: "Central Library Fountain or North Campus Desk",
    status: "Out for Delivery",
    isCancelEligible: true,
    buyer: {
      name: "Aarav Sharma",
      email: "aarav.sharma@dtu.ac.in",
      phone: "+91 98765 12340",
      hostel: "Room 304, Aryabhatta Hostel, DTU",
    },
    trackingHistory: [
      {
        step: "Order Placed",
        time: "14 Nov 2026, 10:30 AM",
        description: "Order placed successfully by student buyer via UPI.",
        completed: true,
      },
      {
        step: "Order Confirmed",
        time: "14 Nov 2026, 11:15 AM",
        description: "Seller verified textbook availability and page condition.",
        completed: true,
      },
      {
        step: "Shipped",
        time: "14 Nov 2026, 01:45 PM",
        description: "Package dispatched with campus peer delivery partner.",
        completed: true,
      },
      {
        step: "Out for Delivery",
        time: "14 Nov 2026, 02:30 PM",
        description: "Peer delivery runner is en route to Central Library Fountain.",
        completed: true,
      },
      {
        step: "Delivered",
        time: "Expected Today by 4:30 PM",
        description: "Physical inspection and OTP-verified handover.",
        completed: false,
      },
    ],
  },
  {
    id: "ORD-9201",
    bookId: "book-1",
    title: "Introduction to Algorithms (CLRS 3rd Ed)",
    bookName: "Introduction to Algorithms (CLRS 3rd Ed)",
    author: "Thomas H. Cormen, Charles E. Leiserson",
    coverImage: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600",
    sellerName: "Devansh Gupta",
    sellerCollege: "Delhi Technological University (DTU)",
    sellerDept: "Civil Engineering, 2nd Year",
    sellerPhone: "+91 98111 54321",
    orderDate: "15 Nov 2026, 09:15 AM",
    totalPrice: 650,
    price: 650,
    originalPrice: 1350,
    discount: "52% OFF",
    deliveryFee: 0,
    paymentMethod: "Cash on Campus Handover",
    transactionId: "COD-CAMPUS-9201",
    meetupLocation: "North Canteen Bench #4, DTU",
    status: "Order Confirmed",
    isCancelEligible: true,
    buyer: {
      name: "Aarav Sharma",
      email: "aarav.sharma@dtu.ac.in",
      phone: "+91 98765 12340",
      hostel: "Room 304, Aryabhatta Hostel, DTU",
    },
    trackingHistory: [
      {
        step: "Order Placed",
        time: "15 Nov 2026, 09:15 AM",
        description: "Order placed. Awaiting seller confirmation.",
        completed: true,
      },
      {
        step: "Order Confirmed",
        time: "15 Nov 2026, 10:00 AM",
        description: "Seller confirmed textbook condition (Like New).",
        completed: true,
      },
      {
        step: "Shipped",
        time: "Expected 15 Nov 2026, 02:00 PM",
        description: "Seller preparing book for campus handover.",
        completed: false,
      },
      {
        step: "Out for Delivery",
        time: "Pending dispatch",
        description: "Delivery runner will notify via SMS when nearby.",
        completed: false,
      },
      {
        step: "Delivered",
        time: "Pending handover",
        description: "Book inspection and payment settlement.",
        completed: false,
      },
    ],
  },
  {
    id: "ORD-7193",
    bookId: "book-6",
    title: "Higher Engineering Mathematics (44th Ed)",
    bookName: "Higher Engineering Mathematics (44th Ed)",
    author: "Dr. B.S. Grewal",
    coverImage: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&q=80&w=600",
    sellerName: "Rohan Verma",
    sellerCollege: "IIT Roorkee",
    sellerDept: "Mechanical Engineering",
    sellerPhone: "+91 97777 88990",
    orderDate: "04 Nov 2026, 03:00 PM",
    totalPrice: 390,
    price: 390,
    originalPrice: 850,
    discount: "54% OFF",
    deliveryFee: 0,
    paymentMethod: "UPI (Paytm)",
    transactionId: "TXN-719380129",
    meetupLocation: "Mechanical Workshop Block Lawn",
    status: "Delivered",
    isCancelEligible: false,
    buyer: {
      name: "Aarav Sharma",
      email: "aarav.sharma@dtu.ac.in",
      phone: "+91 98765 12340",
      hostel: "Room 304, Aryabhatta Hostel, DTU",
    },
    trackingHistory: [
      {
        step: "Order Placed",
        time: "04 Nov 2026, 03:00 PM",
        description: "Order placed successfully.",
        completed: true,
      },
      {
        step: "Order Confirmed",
        time: "04 Nov 2026, 03:30 PM",
        description: "Seller confirmed order.",
        completed: true,
      },
      {
        step: "Shipped",
        time: "04 Nov 2026, 05:00 PM",
        description: "Handed over to courier.",
        completed: true,
      },
      {
        step: "Out for Delivery",
        time: "05 Nov 2026, 11:30 AM",
        description: "Courier arrived at campus hostel gate.",
        completed: true,
      },
      {
        step: "Delivered",
        time: "05 Nov 2026, 01:20 PM",
        description: "Delivered & verified by Aarav Sharma.",
        completed: true,
      },
    ],
  },
  {
    id: "ORD-6022",
    bookId: "book-3",
    title: "Operating System Concepts (10th Ed)",
    bookName: "Operating System Concepts (10th Ed)",
    author: "Abraham Silberschatz, Peter Galvin",
    coverImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=600",
    sellerName: "Sneha Patel",
    sellerCollege: "NIT Surat",
    sellerDept: "Information Technology",
    sellerPhone: "+91 99888 11223",
    orderDate: "16 Nov 2026, 11:00 AM",
    totalPrice: 520,
    price: 520,
    originalPrice: 1100,
    discount: "53% OFF",
    deliveryFee: 0,
    paymentMethod: "UPI (Google Pay)",
    transactionId: "TXN-602283910",
    meetupLocation: "Department Courtyard Lawn",
    status: "Order Placed",
    isCancelEligible: true,
    buyer: {
      name: "Aarav Sharma",
      email: "aarav.sharma@dtu.ac.in",
      phone: "+91 98765 12340",
      hostel: "Room 304, Aryabhatta Hostel, DTU",
    },
    trackingHistory: [
      {
        step: "Order Placed",
        time: "16 Nov 2026, 11:00 AM",
        description: "Order placed. Awaiting seller confirmation.",
        completed: true,
      },
      {
        step: "Order Confirmed",
        time: "Pending",
        description: "Seller will verify textbook condition soon.",
        completed: false,
      },
      {
        step: "Shipped",
        time: "Pending",
        description: "Seller will dispatch package.",
        completed: false,
      },
      {
        step: "Out for Delivery",
        time: "Pending",
        description: "Courier will reach campus meetup point.",
        completed: false,
      },
      {
        step: "Delivered",
        time: "Pending",
        description: "Inspection and final handover.",
        completed: false,
      },
    ],
  },
];

// Helper to calculate tracking stages for any status update
export const STAGES = [
  { id: "Order Placed", label: "Order Placed", defaultDesc: "Order placed successfully by buyer." },
  { id: "Order Confirmed", label: "Order Confirmed", defaultDesc: "Seller confirmed textbook availability & condition." },
  { id: "Shipped", label: "Shipped", defaultDesc: "Package dispatched with campus delivery partner." },
  { id: "Out for Delivery", label: "Out for Delivery", defaultDesc: "Delivery partner is on the way to campus meetup spot." },
  { id: "Delivered", label: "Delivered", defaultDesc: "Textbook successfully inspected and delivered." },
];

export function buildTrackingHistory(currentStatus, baseDate = "Today") {
  if (currentStatus === "Cancelled") {
    return [
      {
        step: "Order Placed",
        time: baseDate,
        description: "Order was initially submitted.",
        completed: true,
      },
      {
        step: "Order Confirmed",
        time: "-",
        description: "Cancelled before dispatch.",
        completed: false,
      },
      {
        step: "Shipped",
        time: "-",
        description: "Cancelled.",
        completed: false,
      },
      {
        step: "Out for Delivery",
        time: "-",
        description: "Cancelled.",
        completed: false,
      },
      {
        step: "Cancelled",
        time: "Today",
        description: "Order was cancelled by buyer or seller.",
        completed: true,
        isCancelled: true,
      },
    ];
  }

  const stageOrder = ["Order Placed", "Order Confirmed", "Shipped", "Out for Delivery", "Delivered"];
  const currentIndex = stageOrder.indexOf(currentStatus);

  return STAGES.map((stage, idx) => {
    const isCompleted = idx <= currentIndex;
    const isCurrent = idx === currentIndex;
    return {
      step: stage.label,
      time: isCompleted ? (isCurrent ? "Today (Latest)" : baseDate) : "Pending",
      description: stage.defaultDesc,
      completed: isCompleted,
      active: isCurrent,
    };
  });
}
