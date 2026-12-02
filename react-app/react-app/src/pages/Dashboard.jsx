// src/pages/Dashboard.jsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { academicCategories } from '../data/booksData';
import { booksAPI } from '../api/apiClient';
import { 
  BookMarked, 
  PlusCircle, 
  Package, 
  CheckCircle2, 
  DollarSign, 
  Trash2, 
  Edit3, 
  Eye, 
  X, 
  AlertTriangle, 
  Tag, 
  Image as ImageIcon,
  Sparkles,
  ShoppingBag,
  TrendingUp,
  RotateCcw,
  BookOpen,
  Loader2,
  MessageSquare
} from 'lucide-react';

const SELLER_STORAGE_KEY = 'bookloop_seller_books';

// Initial sample seller listings for demo (associated with Aman Sharma usr-1)
const initialSellerListings = [
  {
    id: 'sb-1',
    ownerId: 'usr-1',
    sellerId: 'usr-1',
    sellerName: 'Aman Sharma',
    title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    author: 'Robert C. Martin',
    price: 499,
    category: 'Programming',
    condition: 'Like New',
    description: 'Minimal pencil notes in chapter 3, binding is strong. Ideal for CSE semester 4/6 students.',
    coverImage: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&q=80&w=600',
    status: 'active',
    dateListed: '2026-02-15'
  },
  {
    id: 'sb-2',
    ownerId: 'usr-1',
    sellerId: 'usr-1',
    sellerName: 'Aman Sharma',
    title: 'Introduction to Algorithms (CLRS 3rd Edition)',
    author: 'Thomas H. Cormen',
    price: 680,
    category: 'Programming',
    condition: 'Used',
    description: 'Hardcover copy with highlighted pseudocode sections. Good for DSA interviews.',
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600',
    status: 'active',
    dateListed: '2026-02-18'
  },
  {
    id: 'sb-3',
    ownerId: 'usr-1',
    sellerId: 'usr-1',
    sellerName: 'Aman Sharma',
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    price: 340,
    category: 'Self Development',
    condition: 'New',
    description: 'Brand new unread paperback copy won during campus quiz competition.',
    coverImage: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&q=80&w=600',
    status: 'sold',
    soldPrice: 340,
    dateListed: '2026-01-28'
  },
  {
    id: 'sb-4',
    ownerId: 'usr-1',
    sellerId: 'usr-1',
    sellerName: 'Aman Sharma',
    title: 'Concepts of Physics (Vol 1)',
    author: 'Dr. H.C. Verma',
    price: 310,
    category: 'Science',
    condition: 'Used',
    description: 'All physics numerical formulas marked with bookmarks.',
    coverImage: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=600',
    status: 'sold',
    soldPrice: 310,
    dateListed: '2026-01-10'
  }
];

// Presets for student cover image selector
const PRESET_COVERS = [
  { label: 'Programming & Tech', url: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&q=80&w=600' },
  { label: 'Algorithms & Math', url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600' },
  { label: 'Self Growth / Habits', url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600' },
  { label: 'Science & Physics', url: 'https://images.unsplash.com/photo-1507842229451-772379980ee0?auto=format&fit=crop&q=80&w=600' },
  { label: 'Fiction & Literature', url: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600' }
];

export default function Dashboard() {
  const { showToast } = useToast();
  const { currentUser } = useAuth();

  const [backendListings, setBackendListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Normalize backend book
  const normalizeBook = (b) => {
    if (!b) return null;
    return {
      ...b,
      id: b._id || b.id,
      _id: b._id || b.id,
      coverImage:
        b.image ||
        b.coverImage ||
        PRESET_COVERS[0].url,
      price: Number(b.price || 0),
      soldPrice: Number(b.price || 0),
      dateListed: b.createdAt ? new Date(b.createdAt).toISOString().split('T')[0] : '2026-02-15',
    };
  };

  const activeUserId = currentUser?._id || currentUser?.id || null;

  // Fetch real user listings strictly for the currently authenticated user
  const fetchMyListings = useCallback(async () => {
    if (!activeUserId) {
      setBackendListings([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await booksAPI.getMyListings();
      const rawListings = res?.data || res?.books || [];
      if (Array.isArray(rawListings)) {
        setBackendListings(rawListings.map(normalizeBook));
      } else {
        setBackendListings([]);
      }
    } catch (err) {
      console.warn('Could not fetch user listings from backend:', err);
      setBackendListings([]);
    } finally {
      setLoading(false);
    }
  }, [activeUserId]);

  useEffect(() => {
    setBackendListings([]);
    fetchMyListings();
  }, [fetchMyListings]);

  const userListings = backendListings;

  // 2. Compute dynamic initials and profile subtitles
  const userInitials = useMemo(() => {
    if (!currentUser?.name) return 'U';
    const parts = currentUser.name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return parts[0]?.slice(0, 2).toUpperCase() || 'U';
  }, [currentUser?.name]);

  const profileSubtitle = useMemo(() => {
    if (!currentUser) return 'Not provided';
    const academicParts = [];
    if (currentUser.department) academicParts.push(currentUser.department);
    if (currentUser.semester) academicParts.push(currentUser.semester);
    if (currentUser.university) academicParts.push(currentUser.university);
    if (currentUser.college && !currentUser.university && !currentUser.department) {
      academicParts.push(currentUser.college);
    }
    if (currentUser.studentId) academicParts.push(`Student ID: ${currentUser.studentId}`);
    return academicParts.length > 0 ? academicParts.join(' • ') : 'Not provided';
  }, [currentUser]);

  // 3. Modal & Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBookId, setEditingBookId] = useState(null);
  const [deleteConfirmationBook, setDeleteConfirmationBook] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');

  // Form inputs
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    price: '',
    category: 'Programming',
    condition: 'Like New',
    description: '',
    coverImage: PRESET_COVERS[0].url
  });

  // Form validation errors
  const [errors, setErrors] = useState({});

  // 3. Dynamic Statistics Calculation (isolated to current user's inventory)
  const stats = useMemo(() => {
    const totalBooks = userListings.length;
    const activeListings = userListings.filter((b) => b.status === 'active').length;
    const booksSold = userListings.filter((b) => b.status === 'sold').length;
    const totalRevenue = userListings
      .filter((b) => b.status === 'sold')
      .reduce((sum, b) => sum + Number(b.soldPrice || b.price || 0), 0);

    return { totalBooks, activeListings, booksSold, totalRevenue };
  }, [userListings]);

  // Reset form
  const resetForm = () => {
    setFormData({
      title: '',
      author: '',
      price: '',
      category: 'Programming',
      condition: 'Like New',
      description: '',
      coverImage: PRESET_COVERS[0].url
    });
    setErrors({});
    setEditingBookId(null);
  };

  // Open Add modal
  const handleOpenAddModal = () => {
    resetForm();
    setIsFormOpen(true);
  };

  // Open Edit modal
  const handleOpenEditModal = (book) => {
    setFormData({
      title: book.title,
      author: book.author,
      price: String(book.price),
      category: book.category,
      condition: book.condition,
      description: book.description || '',
      coverImage: book.coverImage || PRESET_COVERS[0].url
    });
    setErrors({});
    setEditingBookId(book.id);
    setIsFormOpen(true);
  };

  // Form input change handler
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error for field once user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Book title is required.';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters.';
    }

    if (!formData.author.trim()) {
      newErrors.author = 'Author name is required.';
    }

    if (!formData.price || isNaN(formData.price) || Number(formData.price) <= 0) {
      newErrors.price = 'Please enter a valid price (greater than ₹0).';
    }

    if (!formData.category) {
      newErrors.category = 'Please select an academic category.';
    }

    if (!formData.condition) {
      newErrors.condition = 'Please select the book condition.';
    }

    if (!formData.coverImage.trim()) {
      newErrors.coverImage = 'Cover image URL is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit Handler (Create or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showToast('Please fix the errors in the form.', 'error');
      return;
    }

    try {
      if (editingBookId) {
        // UPDATE operation via backend PUT /api/books/:id
        await booksAPI.update(editingBookId, {
          title: formData.title.trim(),
          author: formData.author.trim(),
          price: Number(formData.price),
          category: formData.category,
          condition: formData.condition,
          description: formData.description.trim(),
          image: formData.coverImage.trim(),
        });
        showToast(`Updated "${formData.title.slice(0, 20)}..." successfully!`, 'success');
      } else {
        // CREATE operation via backend POST /api/books
        await booksAPI.create({
          title: formData.title.trim(),
          author: formData.author.trim(),
          price: Number(formData.price),
          category: formData.category,
          condition: formData.condition,
          description: formData.description.trim(),
          image: formData.coverImage.trim(),
        });
        showToast(`Added "${formData.title.slice(0, 20)}..." to your listings!`, 'success');
      }
      await fetchMyListings();
      setIsFormOpen(false);
      resetForm();
    } catch (err) {
      showToast(err.message || 'Operation failed on server', 'error');
    }
  };

  // DELETE operation via backend DELETE /api/books/:id
  const handleConfirmDelete = async () => {
    if (!deleteConfirmationBook) return;
    const targetId = deleteConfirmationBook._id || deleteConfirmationBook.id;

    try {
      await booksAPI.delete(targetId);
      showToast(`Deleted "${deleteConfirmationBook.title.slice(0, 20)}..."`, 'info');
      await fetchMyListings();
    } catch (err) {
      showToast(err.message || 'Failed to delete listing', 'error');
    } finally {
      setDeleteConfirmationBook(null);
    }
  };

  // TOGGLE STATUS (Active <-> Sold) via backend PUT /api/books/:id
  const handleToggleStatus = async (book) => {
    const targetId = book._id || book.id;
    const newStatus = book.status === 'active' ? 'sold' : 'active';

    try {
      await booksAPI.update(targetId, { status: newStatus });
      showToast(
        newStatus === 'sold'
          ? `Marked "${book.title.slice(0, 18)}..." as Sold! Revenue updated.`
          : `Re-activated "${book.title.slice(0, 18)}..." for sale.`,
        'success'
      );
      await fetchMyListings();
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  // Filtered listings for table view (derived strictly from userListings)
  const displayedListings = useMemo(() => {
    if (statusFilter === 'all') return userListings;
    return userListings.filter((b) => b.status === statusFilter);
  }, [userListings, statusFilter]);

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-10 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* User Profile Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#0F382C] text-amber-300 font-serif font-black text-2xl flex items-center justify-center shadow-md shadow-[#0F382C]/20 border border-emerald-900 shrink-0">
              {userInitials}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-serif text-2xl sm:text-3xl font-black text-slate-900">
                  {currentUser?.name || 'Student Seller'}
                </h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-200">
                  Verified Campus Seller
                </span>
              </div>
              <p className="text-xs sm:text-sm text-stone-500 mt-1">
                {currentUser?.email ? (
                  <span className="font-medium text-stone-600">{currentUser.email} • </span>
                ) : null}
                <span>{profileSubtitle}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/messages"
              className="px-4 py-3 bg-emerald-50 hover:bg-emerald-100 text-[#0F382C] border border-emerald-200 text-xs sm:text-sm font-bold rounded-xl shadow-2xs transition-all flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-emerald-700" />
              <span>Buyer Messages</span>
            </Link>

            <button
              onClick={handleOpenAddModal}
              className="px-5 py-3 bg-[#0F382C] hover:bg-emerald-950 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all flex items-center gap-2 active:scale-95 cursor-pointer shrink-0"
            >
              <PlusCircle className="w-4 h-4 text-amber-400" />
              <span>Add New Book Listing</span>
            </button>
          </div>
        </div>

        {/* 4 Dashboard Metric Statistics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* 1. Total Books */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-stone-200/90 shadow-xs hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Total Books
              </span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <Package className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black font-mono text-slate-900">
              {stats.totalBooks}
            </p>
            <p className="text-[11px] text-stone-400 mt-1">Managed in your catalog</p>
          </div>

          {/* 2. Active Listings */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-stone-200/90 shadow-xs hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Active Listings
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black font-mono text-emerald-800">
              {stats.activeListings}
            </p>
            <p className="text-[11px] text-emerald-600 mt-1 font-medium">Visible to campus buyers</p>
          </div>

          {/* 3. Books Sold */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-stone-200/90 shadow-xs hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Books Sold
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black font-mono text-amber-800">
              {stats.booksSold}
            </p>
            <p className="text-[11px] text-stone-400 mt-1">Completed campus handovers</p>
          </div>

          {/* 4. Total Revenue */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-stone-200/90 shadow-xs hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Total Revenue
              </span>
              <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black font-mono text-slate-900">
              ₹{stats.totalRevenue}
            </p>
            <p className="text-[11px] text-purple-700 mt-1 font-medium">0% Commission kept</p>
          </div>
        </div>

        {/* Listings Section (Header + Filter Tabs) */}
        <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm overflow-hidden">
          
          <div className="p-6 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-xl font-bold text-slate-900">
                My Book Inventory
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Manage, update, and track your active textbooks and sale history.
              </p>
            </div>

            {/* Filter pills */}
            <div className="flex items-center gap-1.5 bg-stone-100 p-1.5 rounded-2xl self-start sm:self-auto border border-stone-200">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  statusFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-stone-600 hover:text-slate-900'
                }`}
              >
                All ({userListings.length})
              </button>
              <button
                onClick={() => setStatusFilter('active')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  statusFilter === 'active'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-stone-600 hover:text-slate-900'
                }`}
              >
                Active ({stats.activeListings})
              </button>
              <button
                onClick={() => setStatusFilter('sold')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  statusFilter === 'sold'
                    ? 'bg-white text-amber-800 shadow-xs'
                    : 'text-stone-600 hover:text-slate-900'
                }`}
              >
                Sold ({stats.booksSold})
              </button>
            </div>
          </div>

          {/* Table / Responsive Card Layout */}
          {loading ? (
            <div className="text-center py-16 px-4">
              <Loader2 className="w-10 h-10 text-[#0F382C] animate-spin mx-auto mb-3" />
              <p className="text-sm font-semibold text-stone-600">Loading your listings from BookLoop backend...</p>
            </div>
          ) : displayedListings.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center mx-auto mb-4 shadow-xs">
                <BookOpen className="w-8 h-8" />
              </div>
              <p className="font-serif font-bold text-slate-800 text-xl">
                {userListings.length === 0
                  ? "You haven't listed any books yet."
                  : statusFilter === 'sold'
                  ? 'No books sold yet.'
                  : 'No active listings found.'}
              </p>
              <p className="text-stone-500 text-xs mt-1.5 max-w-sm mx-auto">
                {userListings.length === 0
                  ? 'Start selling your course textbooks, reference guides, or novels to earn campus credits and connect with buyers.'
                  : statusFilter === 'sold'
                  ? 'When buyers complete a purchase and pickup, mark your listing as sold here to record your earnings.'
                  : 'All your listings have either been sold or archived.'}
              </p>
              <button
                onClick={handleOpenAddModal}
                className="mt-5 px-5 py-2.5 bg-[#0F382C] hover:bg-emerald-950 text-amber-300 text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 inline-flex items-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{userListings.length === 0 ? 'Add Your First Book' : 'List a Book Now'}</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-stone-50/70 border-b border-stone-200/80 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                    <th className="py-3.5 px-6">Book Details</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Condition</th>
                    <th className="py-3.5 px-4">Price</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-xs">
                  {displayedListings.map((book) => (
                    <tr key={book.id} className="hover:bg-stone-50/60 transition-colors">
                      
                      {/* Book Thumbnail & Info */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={book.coverImage}
                            alt={book.title}
                            onError={(e) => {
                              e.currentTarget.src = "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600";
                            }}
                            className="w-12 h-16 object-cover rounded-lg border border-stone-200 shrink-0 shadow-2xs"
                          />
                          <div className="min-w-0 max-w-xs">
                            <h4 className="font-serif font-bold text-sm text-slate-900 truncate">
                              {book.title}
                            </h4>
                            <p className="text-[11px] text-stone-500 truncate">by {book.author}</p>
                            <p className="text-[10px] text-stone-400 mt-0.5">
                              Listed on {book.dateListed || '2026-02-15'}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-4 px-4">
                        <span className="font-medium px-2.5 py-1 rounded-md bg-stone-100 text-stone-700 text-[11px]">
                          {book.category}
                        </span>
                      </td>

                      {/* Condition */}
                      <td className="py-4 px-4">
                        <span
                          className={`font-semibold px-2 py-0.5 rounded text-[11px] ${
                            book.condition === 'New'
                              ? 'bg-purple-50 text-purple-700 border border-purple-200'
                              : book.condition === 'Like New'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {book.condition}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="py-4 px-4 font-mono font-black text-sm text-slate-900">
                        ₹{book.price}
                      </td>

                      {/* Status + Toggle */}
                      <td className="py-4 px-4">
                        <button
                          onClick={() => handleToggleStatus(book)}
                          title="Click to toggle status"
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                            book.status === 'active'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              book.status === 'active' ? 'bg-emerald-500' : 'bg-stone-400'
                            }`}
                          />
                          <span>{book.status === 'active' ? 'Active' : 'Sold'}</span>
                        </button>
                      </td>

                      {/* Actions: Edit, Delete, View */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/books/${book.id}`}
                            title="View book detail page"
                            className="p-1.5 rounded-lg text-stone-400 hover:text-slate-800 hover:bg-stone-100 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>

                          <button
                            onClick={() => handleOpenEditModal(book)}
                            title="Edit listing"
                            className="p-1.5 rounded-lg text-stone-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => setDeleteConfirmationBook(book)}
                            title="Delete listing"
                            className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>

      </div>

      {/* CREATE / UPDATE MODAL FORM */}
      {isFormOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setIsFormOpen(false)}
        >
          <div 
            className="relative bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200 p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-stone-100 mb-6">
              <div>
                <h3 className="font-serif text-xl font-bold text-slate-900">
                  {editingBookId ? 'Edit Book Listing' : 'List a Book for Sale'}
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  {editingBookId
                    ? 'Update the details for this campus listing.'
                    : 'Fill in details to post your textbook to campus buyers.'}
                </p>
              </div>
              <button
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-slate-800 hover:bg-stone-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Controlled Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Book Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g. Operating System Concepts"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-hidden ${
                    errors.title
                      ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                      : 'border-stone-200 focus:border-[#0F382C]'
                  }`}
                />
                {errors.title && (
                  <p className="text-[11px] text-rose-500 mt-1">{errors.title}</p>
                )}
              </div>

              {/* Author */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Author <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="author"
                  value={formData.author}
                  onChange={handleInputChange}
                  placeholder="e.g. Abraham Silberschatz"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-hidden ${
                    errors.author
                      ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                      : 'border-stone-200 focus:border-[#0F382C]'
                  }`}
                />
                {errors.author && (
                  <p className="text-[11px] text-rose-500 mt-1">{errors.author}</p>
                )}
              </div>

              {/* Category & Condition */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-xs font-medium focus:outline-hidden focus:border-[#0F382C] cursor-pointer"
                  >
                    {academicCategories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Condition <span className="text-rose-500">*</span>
                  </label>
                  <select
                    name="condition"
                    value={formData.condition}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-xs font-medium focus:outline-hidden focus:border-[#0F382C] cursor-pointer"
                  >
                    <option value="New">New (Unused copy)</option>
                    <option value="Like New">Like New (Clean pages, no marks)</option>
                    <option value="Used">Used (Readable, may have notes)</option>
                  </select>
                </div>
              </div>

              {/* Price */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Selling Price (₹) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="e.g. 450"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono font-bold focus:outline-hidden ${
                    errors.price
                      ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                      : 'border-stone-200 focus:border-[#0F382C]'
                  }`}
                />
                {errors.price && (
                  <p className="text-[11px] text-rose-500 mt-1">{errors.price}</p>
                )}
              </div>

              {/* Cover Image Preset Picker & Custom Input */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  Cover Image URL <span className="text-rose-500">*</span>
                </label>

                {/* Preset Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_COVERS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, coverImage: preset.url }))}
                      className={`text-[10px] font-semibold px-2.5 py-1 rounded-lg border transition-all ${
                        formData.coverImage === preset.url
                          ? 'bg-[#0F382C] text-white border-[#0F382C]'
                          : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <input
                  type="url"
                  name="coverImage"
                  value={formData.coverImage}
                  onChange={handleInputChange}
                  placeholder="https://images.unsplash.com/..."
                  className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-hidden ${
                    errors.coverImage
                      ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                      : 'border-stone-200 focus:border-[#0F382C]'
                  }`}
                />
                {errors.coverImage && (
                  <p className="text-[11px] text-rose-500 mt-1">{errors.coverImage}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Description & Condition Notes
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Mention edition, semester course code, or campus meetup point..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:outline-hidden focus:border-[#0F382C]"
                />
              </div>

              {/* Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#0F382C] hover:bg-emerald-950 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95"
                >
                  {editingBookId ? 'Save Changes' : 'Publish Listing'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deleteConfirmationBook && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setDeleteConfirmationBook(null)}
        >
          <div 
            className="relative bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-stone-200 shadow-2xl text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <h3 className="font-serif text-xl font-bold text-slate-900">
              Confirm Deletion
            </h3>

            <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
              Are you sure you want to remove <strong className="text-slate-900">"{deleteConfirmationBook.title}"</strong> from your campus listings? This action cannot be undone.
            </p>

            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                onClick={() => setDeleteConfirmationBook(null)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold border border-stone-200 text-stone-700 hover:bg-stone-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Book</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
