# BookLoop — College React.js Practical & Viva Edition

> **BookLoop** is a modern, responsive, circular book exchange & marketplace web application designed for college campuses. This standalone React.js application demonstrates both core and advanced React.js concepts for university practical examinations, laboratory presentations, and technical vivas.

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18.0.0 or higher recommended)
- npm or pnpm

### Installation & Execution
```bash
# 1. Navigate to the React application directory
cd react-app

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
# App starts at: http://localhost:5173/ (or next available port)

# 4. Production build
npm run build

# 5. Preview production build
npm run preview
```

---

## 🎓 Advanced React.js Concepts Guide (For Viva & Practical)

| Concept | File Location | Functional Purpose in Project |
|---|---|---|
| **`useState`** | `src/pages/Login.jsx`, `src/pages/Register.jsx`, `src/pages/Explore.jsx` | Controlled form inputs, filter parameters, modal toggle states |
| **`useReducer`** | `src/context/CartContext.jsx` | Complex cart state machine (`ADD_TO_CART`, `INCREASE_QUANTITY`, `DECREASE_QUANTITY`, `REMOVE_FROM_CART`, `CLEAR_CART`) |
| **`useContext`** | `src/context/CartContext.jsx`, `WishlistContext.jsx`, `AuthContext.jsx`, `ToastContext.jsx` | Eliminates prop-drilling; exposes global Cart, Wishlist, Auth, and Toast state across the entire component tree |
| **`useMemo`** | `src/pages/Explore.jsx`, `src/pages/Dashboard.jsx` | Optimizes expensive multi-criteria book filtering, sorting, and live seller revenue metrics, skipping recalculation on unrelated re-renders |
| **`useCallback`** | `src/pages/Explore.jsx` | Preserves referential equality of event handlers passed down to `React.memo(SearchFilterBar)` |
| **`useRef`** | `src/components/SearchFilterBar.jsx` | Imperative DOM access to focus the search input programmatically on clear and on keyboard shortcut (`/`) |
| **`useEffect` + `AbortController`** | `src/hooks/useIsbnLookup.js` | Asynchronous API fetching with clean cancellation preventing memory leaks and race conditions on unmount |
| **`React.memo`** | `src/components/BookCard.jsx`, `CategoryCard.jsx`, `SearchFilterBar.jsx` | Higher Order Component (HOC) that memoizes rendered output, skipping reconciliation for unchanged cards |
| **Custom Hook `useLocalStorage`** | `src/hooks/useLocalStorage.js` | Reusable state synchronization with `localStorage` featuring lazy initial state evaluation |
| **Custom Hook `useIsbnLookup`** | `src/hooks/useIsbnLookup.js` | Real-time Open Library REST API querying with loading, error, and cached fallback states |
| **React Router DOM v7** | `src/App.jsx`, `src/components/ProtectedRoute.jsx` | Client-side routing (`/`, `/explore`, `/books/:id`, `/cart`, `/wishlist`, `/sell`, `/dashboard`, `/login`, `/register`) without page reloads |

---

## 🛠️ Key Application Features

### 1. Campus Textbook Marketplace (`/explore`)
- **Reactive Search**: Search by title, author, or ISBN.
- **Dynamic Categories**: Programming, Fiction, Science, Self Development, Competitive Exams.
- **Sorting**: Price Low to High, Price High to Low, Highest Rated ★.
- **Filter by Condition**: New, Like New, Used / Acceptable.
- **Barter Toggle**: One-click filter to display only books available for student barter swap.
- **Keyboard Shortcut**: Press `/` from anywhere on the explore page to automatically focus the search bar via `useRef`.

### 2. Open Library REST API Integration (`/sell`)
- Query live bibliographic metadata from Open Library (`https://openlibrary.org/`).
- Handles all 3 API lifecycles: **Loading** (animated spinner), **Error** (descriptive alert), and **Success** (autofills Title, Author, Description, and Cover).
- **Offline Fallback**: Pre-cached demo responses for common books (`9780132350884`, `9780262033848`, `9780735211292`) ensure the viva demonstration succeeds even if internet or campus proxy is unavailable.

### 3. Shopping Cart & Wishlist with Reducer State
- **Cart (`useReducer`)**: Prevents duplicate entries by incrementing quantity. Provides interactive `(+)` and `(-)` quantity steppers, item removal, dynamic subtotal calculations, and order handover summary.
- **Wishlist**: Save pre-loved books, with a 1-click **"Move to Cart"** action that transfers the book and clears it from the wishlist.
- **Persistent State**: Both Cart and Wishlist synchronize with `localStorage` and restore upon browser refresh.

### 4. Seller Inventory Dashboard (`/dashboard`)
- **Dynamic Financial Metrics**: Total Books, Active Listings, Books Sold, and Total Revenue recalculate in real-time.
- **Full CRUD Operations**:
  - **Create**: Add book with validation.
  - **Read**: Responsive inventory table with status toggle (`Active` ↔ `Sold`).
  - **Update**: Edit book modal with pre-filled state.
  - **Delete**: Protected with a confirmation modal dialog.

### 5. Demo Authentication & Protected Routes
- **Demo Accounts**:
  - Email: `student@college.edu`
  - Password: `password123`
  - Quick **"Autofill"** button on the Login page for rapid demonstration.
- **Show/Hide Password**: Interactive eye icon toggle.
- **Route Guarding**: `ProtectedRoute` guards `/dashboard` and `/sell`, redirecting unauthenticated visitors to `/login` while preserving their intended destination via `location.state`.

---

## 🧪 Testing Checklist for Evaluators

1. **Navigation**: Navigate across all routes using the top Navbar without observing full page reloads.
2. **Keyboard Shortcut**: Navigate to `/explore` and press `/` on your keyboard to test input focus via `useRef`.
3. **Cart & Wishlist**: Click the Heart icon on any card to add to Wishlist. Add multiple copies to the Cart and observe the Navbar counter updating.
4. **ISBN Lookup**: Visit `/sell`, click `9780132350884 (Clean Code)`, and click **"Fetch Details"** to observe live API integration.
5. **Dashboard CRUD**: Visit `/dashboard`, click **"Add New Book Listing"**, edit an existing book, and toggle its status to watch revenue update dynamically.
6. **Persistence**: Add items to your cart, refresh the browser (`F5`), and verify data is restored from `localStorage`.
