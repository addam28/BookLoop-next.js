// src/pages/Home.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Hero from '../components/Hero';
import Categories from '../components/Categories';
import FeaturedBooks from '../components/FeaturedBooks';
import HowItWorks from '../components/HowItWorks';

export default function Home({ onAddToCart }) {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (query) => {
    if (query && query.trim()) {
      navigate(`/explore?q=${encodeURIComponent(query.trim())}`);
    } else {
      const element = document.getElementById('featured-books-section');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleCategorySelect = (categoryName) => {
    navigate(`/explore?category=${encodeURIComponent(categoryName)}`);
  };

  const handleExplore = () => {
    navigate('/explore');
  };

  return (
    <main className="min-h-screen">
      {/* 1. Hero Section */}
      <Hero
        onExploreClick={handleExplore}
        onSellClick={() => navigate('/sell')}
        onSearchSubmit={handleSearch}
      />

      {/* 2. Categories Section */}
      <Categories
        selectedCategory={selectedCategory}
        onSelectCategory={handleCategorySelect}
      />

      {/* 3. Featured Books Section */}
      <div id="featured-books-section">
        <FeaturedBooks
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onAddToCart={onAddToCart}
          searchQuery={searchQuery}
        />
      </div>

      {/* 4. How It Works Section */}
      <HowItWorks
        onGetStarted={() => navigate('/sell')}
      />
    </main>
  );
}
