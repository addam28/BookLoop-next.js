import "./globals.css";
import { BookProvider } from "@/context/BookContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import QuickViewModal from "@/components/QuickViewModal";
import CartDrawer from "@/components/CartDrawer";
import WishlistDrawer from "@/components/WishlistDrawer";
import AuthModal from "@/components/AuthModal";
import ToastNotification from "@/components/ToastNotification";

export const metadata = {
  title: "BookLoop – Book Exchange & Selling Portal for College Students",
  description:
    "Buy, sell, and exchange college textbooks, reference guides, and novels directly with fellow students. Save up to 70% with peer-to-peer campus meetups.",
  keywords: [
    "BookLoop",
    "College book exchange",
    "Sell college textbooks",
    "Student book portal",
    "Engineering books",
    "Campus book barter",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <body className="min-h-full flex flex-col bg-[#FAF8F4] text-stone-900 antialiased selection:bg-amber-200 selection:text-stone-900">
        <BookProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <QuickViewModal />
          <CartDrawer />
          <WishlistDrawer />
          <AuthModal />
          <ToastNotification />
        </BookProvider>
      </body>
    </html>
  );
}
