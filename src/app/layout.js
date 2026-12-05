import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { BookProvider } from "@/context/BookContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import QuickViewModal from "@/components/QuickViewModal";
import CartDrawer from "@/components/CartDrawer";
import WishlistDrawer from "@/components/WishlistDrawer";
import AuthModal from "@/components/AuthModal";
import ToastNotification from "@/components/ToastNotification";

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('bookloop-theme');
    var isDark = stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  } catch (e) {}
})();
`;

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
    <html lang="en" className="h-full scroll-smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-[#FAF8F4] dark:bg-[#0E141B] text-stone-900 dark:text-stone-100 antialiased selection:bg-amber-200 dark:selection:bg-amber-500/30 selection:text-stone-900 dark:selection:text-amber-100 transition-colors duration-200">
        <ThemeProvider>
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
        </ThemeProvider>
      </body>
    </html>
  );
}
