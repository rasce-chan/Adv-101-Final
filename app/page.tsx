'use client';

import { useState, useEffect, useCallback } from 'react';
import './globals.css'; 

interface Item {
  id: number;
  title: string;
  type: string;
  genre: string;
  release_year: number;
}

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    type: 'Movie' as 'Movie' | 'Book',
    genre: '',
    release_year: new Date().getFullYear(),
  });
  const [filter, setFilter] = useState<'all' | 'Movie' | 'Book'>('all');
  const [successMessage, setSuccessMessage] = useState('');
  const [isDark, setIsDark] = useState(true); 
  const [showExitModal, setShowExitModal] = useState(false);
  const [isWelcome, setIsWelcome] = useState(true);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [activeSection, setActiveSection] = useState<'home' | 'about'>('home'); 

  // FETCH items from API
  const fetchItems = useCallback(async () => {
    try {
      const res = await fetch("/api/items");
      if (!res.ok) {
        const text = await res.text();
        console.error("Failed response from /api/items:", res.status, text);
        setItems([]);
        return;
      }
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching items:", error);
      setItems([]);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const startDashboard = () => {
    if (name.trim() && username.trim()) setIsWelcome(false);
  };

  const handleExit = () => {
    setShowExitModal(true);
  };

  const confirmExit = () => {
    setShowExitModal(false);
    setIsWelcome(true); 
  };

  const handleAdd = () => {
    setEditingItem(null);
    setFormData({ title: '', type: 'Movie', genre: '', release_year: new Date().getFullYear() });
    setShowModal(true);
  };

  const handleEdit = (item: Item) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      type: item.type as 'Movie' | 'Book',
      genre: item.genre,
      release_year: item.release_year,
    });
    setShowModal(true);
  };

  // CREATE or UPDATE
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (!editingItem) {
        // CREATE
        const res = await fetch("/api/items", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });

        if (!res.ok) {
          const text = await res.text();
          console.error("POST failed:", res.status, text);
          setSuccessMessage("Failed to add item");
          setShowModal(false);
          setTimeout(() => setSuccessMessage(''), 3000);
          return;
        }

        setSuccessMessage("Item added successfully!");
      } else {
        // UPDATE
        const res = await fetch("/api/items", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingItem.id, ...formData }),
        });

        if (!res.ok) {
          const text = await res.text();
          console.error("PUT failed:", res.status, text);
          setSuccessMessage("Failed to update item");
          setShowModal(false);
          setTimeout(() => setSuccessMessage(''), 3000);
          return;
        }

        setSuccessMessage("Item updated successfully!");
      }

      setShowModal(false);
      setEditingItem(null);
      setTimeout(() => setSuccessMessage(''), 3000);

      await fetchItems();
    } catch (error) {
      console.error("Error submitting:", error);
      setSuccessMessage("Failed to submit");
      setShowModal(false);
      setTimeout(() => setSuccessMessage(''), 3000);
    }
  };

  // DELETE
  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure?')) return;

    try {
      const res = await fetch("/api/items", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("DELETE failed:", res.status, text);
        setSuccessMessage("Failed to delete item");
        setTimeout(() => setSuccessMessage(''), 3000);
        return;
      }

      setSuccessMessage('Item deleted successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);

      await fetchItems();
    } catch (error) {
      console.error("Delete failed:", error);
      setSuccessMessage("Failed to delete item");
      setTimeout(() => setSuccessMessage(''), 3000);
    }
  };

  const filteredItems = filter === 'all' ? items : items.filter((item) => item.type === filter);

  const getCardClasses = (type: string, genre: string) => {
    const g = genre.toLowerCase();
    const base = 'p-4 rounded-2xl shadow-lg transform hover:scale-[1.02] transition cursor-pointer border';
    
    if (isDark) {
      if (type === 'Movie') {
        if (g.includes('action') || g.includes('thriller') || g.includes('horror')) return `${base} bg-red-900 border-red-700 text-gray-100`;
        if (g.includes('sci-fi') || g.includes('fantasy')) return `${base} bg-blue-900 border-blue-700 text-gray-100`;
        if (g.includes('romantic') || g.includes('comedy') || g.includes('family')) return `${base} bg-yellow-800 border-yellow-600 text-gray-100`;
        if (g.includes('drama') || g.includes('period')) return `${base} bg-amber-900 border-amber-700 text-gray-100`;
      } else if (type === 'Book') {
        if (g.includes('mystery') || g.includes('thriller') || g.includes('crime')) return `${base} bg-gray-700 border-gray-500 text-white`;
        if (g.includes('nonfiction') || g.includes('professional')) return `${base} bg-teal-800 border-teal-600 text-gray-100`;
        if (g.includes('fantasy')) return `${base} bg-green-900 border-green-700 text-gray-100`;
        if (g.includes('romance')) return `${base} bg-pink-900 border-pink-700 text-gray-100`;
        if (g.includes('general') || g.includes('literary') || g.includes('fiction')) return `${base} bg-indigo-900 border-indigo-700 text-white`;
      }
      return `${base} bg-gray-800 border-gray-700 text-gray-100`;
    } 
    
    else {
      if (type === 'Movie') {
        if (g.includes('action') || g.includes('thriller') || g.includes('horror')) return `${base} bg-red-100 border-red-300 text-red-900`;
        if (g.includes('sci-fi') || g.includes('fantasy')) return `${base} bg-blue-100 border-blue-300 text-blue-900`;
        if (g.includes('romantic') || g.includes('comedy') || g.includes('family')) return `${base} bg-yellow-100 border-yellow-300 text-yellow-900`;
        if (g.includes('drama') || g.includes('period')) return `${base} bg-amber-100 border-amber-300 text-amber-900`;
      } else if (type === 'Book') {
        if (g.includes('mystery') || g.includes('thriller') || g.includes('crime')) return `${base} bg-gray-200 border-gray-400 text-gray-900`;
        if (g.includes('nonfiction') || g.includes('professional')) return `${base} bg-teal-100 border-teal-300 text-teal-900`;
        if (g.includes('fantasy')) return `${base} bg-green-100 border-green-300 text-green-900`;
        if (g.includes('romance')) return `${base} bg-pink-100 border-pink-300 text-pink-900`;
        if (g.includes('general') || g.includes('literary') || g.includes('fiction')) return `${base} bg-indigo-100 border-indigo-300 text-indigo-900`;
      }
      return `${base} bg-white border-gray-200 text-gray-900`;
    }
  };

  if (isWelcome) {
    return (
      <div className={`w-full h-screen flex flex-col items-center justify-center ${isDark ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
        <h1 className="text-6xl font-bold mb-6" style={{ fontFamily: 'Lobster, cursive' }}>CataList</h1>
        <div className="w-80 bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg flex flex-col space-y-4">
          <input
            type="text"
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-2 border rounded bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          />
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full p-2 border rounded bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          />
          <button onClick={startDashboard} className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition">ENTER</button>
          <button onClick={() => setIsDark(!isDark)} className="w-mid bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition">
            {isDark ? '🌞' : '🌚'}
          </button>
        </div>
      </div>
    );
  }

  const navClass = `px-4 py-2 ${isDark ? 'hover:text-blue-400' : 'hover:text-blue-700'} transition cursor-pointer`;
  const activeNavClass = `px-4 py-2 text-blue-400 border-b-2 ${isDark ? 'border-blue-400' : 'border-blue-700'} font-semibold transition cursor-pointer`;
  const navBgClass = isDark ? 'bg-gray-800' : 'bg-white border-b border-gray-200 shadow-md';
  const heroBgClass = isDark ? 'bg-black/50 border-b border-gray-700' : 'bg-white border-b border-gray-200';
  const heroTitleColorClass = isDark ? 'from-blue-400 to-purple-600' : 'from-blue-600 to-purple-800';
  const heroTextColorClass = isDark ? 'text-gray-200' : 'text-gray-700';
  const collectionSummaryBg = isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border border-gray-200';

  const titleHoverClass = isDark 
    ? 'text-white hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-400 hover:to-purple-600' 
    : 'text-gray-900 hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-600 hover:to-purple-800';


  return (
    <div className={`w-full min-h-screen ${isDark ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'} transition-colors duration-300`}>

      {/* Sticky Navigation Bar */}
      <nav className={`sticky top-0 z-10 w-full p-4 flex justify-between items-center shadow-xl ${navBgClass}`}>
        <h1 className={`text-3xl font-bold transition-all duration-300 cursor-pointer ${titleHoverClass}`} style={{ fontFamily: 'Lobster, cursive' }}>
          CataList
        </h1>
        
        <div className="flex space-x-6">
          <button onClick={() => setActiveSection('home')} className={activeSection === 'home' ? activeNavClass : navClass}>
            Home
          </button>
          <button onClick={() => setActiveSection('about')} className={activeSection === 'about' ? activeNavClass : navClass}>
            About
          </button>
          <button onClick={handleExit} className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition">
            Exit
          </button>
          <button onClick={() => setIsDark(!isDark)} className="px-3 rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition">
            {isDark ? '🌞' : '🌚'}
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      {activeSection === 'home' && (
        <div className={`min-h-[50vh] flex items-center justify-center p-8 text-center ${heroBgClass}`}>
          <div className="max-w-4xl mx-auto">
            <h2 className={`text-6xl md:text-8xl font-extrabold mb-6 tracking-tight text-transparent bg-clip-text bg-gradient-to-r ${heroTitleColorClass}`}>
              CataList
            </h2>
            <p className="text-lg md:text-xl font-medium">Personal Movie/Books Collector.</p>
            <p className={`text-lg mt-2 ${heroTextColorClass}`}>Welcome, {name}! (@{username})</p>
          </div>
        </div>
      )}

      {/* Main Content */}
      {activeSection === 'home' && (
        <main className="p-8 max-w-7xl mx-auto">
          <h3 className="text-3xl font-bold mb-8 border-b border-gray-700 pb-2">Your Collection</h3>

          {successMessage && (
            <div className="mb-6 p-3 rounded-2xl bg-green-800 text-green-100 text-center transition shadow-lg">
              {successMessage}
            </div>
          )}

          <div className={`flex flex-col sm:flex-row justify-between items-center mb-8 p-6 rounded-2xl shadow-lg ${collectionSummaryBg}`}>
            <div className="mb-4 sm:mb-0">
              <p className="text-xl">Total Items: <strong>{items.length}</strong></p>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Movies: {items.filter((i) => i.type === 'Movie').length} | Books: {items.filter((i) => i.type === 'Book').length}
              </p>
            </div>
            
            <div className="flex space-x-3 items-center">
              <select 
                value={filter}
                onChange={(e) => setFilter(e.target.value as 'all' | 'Movie' | 'Book')}
                className={`p-2 border rounded-lg ${isDark ? 'border-gray-600 bg-gray-700 text-gray-100' : 'border-gray-300 bg-white text-gray-900'} focus:ring-blue-500 focus:border-blue-500`}
              >
                <option value="all">All</option>
                <option value="Movie">Movies</option>
                <option value="Book">Books</option>
              </select>

              <button
                onClick={handleAdd}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition font-medium shadow-md"
              >
                + Add New Item
              </button>
            </div>
          </div>

          {/* Item Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredItems.map((item) => (
              <div key={item.id} className={getCardClasses(item.type, item.genre)}>
                <h3 className="text-2xl font-bold mb-2">{item.title}</h3>
                <span
                  className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full bg-opacity-30 text-white mb-2"
                  style={{
                    backgroundColor:
                      item.type === 'Movie'
                        ? 'rgba(59, 130, 246, 0.5)'
                        : 'rgba(168, 85, 247, 0.5)',
                  }}
                >
                  {item.type}
                </span>
                <p className="text-sm mb-1">Genre: {item.genre}</p>
                <p className="text-sm mb-4">Year: {item.release_year}</p>

                <div className="flex space-x-3">
                  <button
                    onClick={() => handleEdit(item)}
                    className={`${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-700 hover:text-blue-500'} font-medium`}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className={`${isDark ? 'text-red-400 hover:text-red-300' : 'text-red-700 hover:text-red-500'} font-medium`}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}

            {filteredItems.length === 0 && (
              <p className="text-gray-500 col-span-full text-center py-10">
                No items found in your collection.
              </p>
            )}
          </div>
        </main>
      )}

      {/* About Section */}
      {activeSection === 'about' && (
        <div className="p-8 max-w-4xl mx-auto min-h-[60vh]">
          <h3 className="text-4xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600">
            About CataList
          </h3>
          <p className={`text-lg mb-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            CataList is the simple, sophisticated way to manage your personal library of Movies and Books.  
            With an intuitive interface, it's designed to help you quickly catalog your next read or watch.
          </p>
          <div className={`mt-8 pt-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-300'}`}>
            <h4 className="text-2xl font-semibold mb-3 text-blue-400">Features:</h4>
            <ul className={`list-disc list-inside space-y-1 ml-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              <li>Dynamic Card Styling based on item Type and Genre.</li>
              <li>Toggleable Dark/Light Mode.</li>
              <li>Simple form validation for adding new items.</li>
            </ul>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className={`p-6 rounded-2xl shadow-2xl w-full max-w-md relative border ${isDark ? 'bg-gray-800 text-gray-100 border-blue-600' : 'bg-white text-gray-900 border-blue-400'}`}>
            <button
              onClick={() => setShowModal(false)}
              className={`absolute top-4 right-4 text-2xl transition ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}
            >
              ×
            </button>

            <h2 className={`text-3xl font-bold mb-6 ${isDark ? 'text-blue-400' : 'text-blue-700'}`}>
              {editingItem ? 'Edit Item' : 'Add New Item'}
            </h2>

            <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
              <input
                type="text"
                placeholder="Title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className={`p-3 rounded-lg border ${isDark ? 'border-gray-600 bg-gray-700 text-gray-100 placeholder-gray-400' : 'border-gray-300 bg-gray-50 text-gray-900 placeholder-gray-500'} focus:ring-blue-500 focus:border-blue-500`}
                required
              />

              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as 'Movie' | 'Book' })}
                className={`p-3 rounded-lg border ${isDark ? 'border-gray-600 bg-gray-700 text-gray-100' : 'border-gray-300 bg-gray-50 text-gray-900'} focus:ring-blue-500 focus:border-blue-500`}
              >
                <option value="Movie">Movie</option>
                <option value="Book">Book</option>
              </select>

              <input
                type="text"
                placeholder="Genre (e.g., Action, Sci-Fi, Mystery)"
                value={formData.genre}
                onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                className={`p-3 rounded-lg border ${isDark ? 'border-gray-600 bg-gray-700 text-gray-100 placeholder-gray-400' : 'border-gray-300 bg-gray-50 text-gray-900 placeholder-gray-500'} focus:ring-blue-500 focus:border-blue-500`}
              />

              <input
                type="number"
                placeholder="Release Year"
                value={formData.release_year}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    release_year: parseInt(e.target.value) || new Date().getFullYear(),
                  })
                }
                className={`p-3 rounded-lg border ${isDark ? 'border-gray-600 bg-gray-700 text-gray-100 placeholder-gray-400' : 'border-gray-300 bg-gray-50 text-gray-900 placeholder-gray-500'} focus:ring-blue-500 focus:border-blue-500`}
              />

              <button
                type="submit"
                className="mt-4 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold shadow-lg"
              >
                {editingItem ? 'Update Collection' : 'Add to Collection'}
              </button>
            </form>

            <button
              onClick={() => setShowModal(false)}
              className={`mt-4 text-sm ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Exit Modal */}
      {showExitModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className={`p-8 rounded-2xl shadow-2xl w-full max-w-sm relative text-center border ${isDark ? 'bg-gray-800 text-gray-100 border-red-600' : 'bg-white text-gray-900 border-red-400'}`}>
            <button
              onClick={() => setShowExitModal(false)}
              className={`absolute top-2 right-2 text-2xl transition ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}
            >
              ×
            </button>

            <p className="text-xl mb-6">
              Enjoy your List and make sure to WATCH and READ it in the future 🤓
            </p>

            <div className="flex justify-center space-x-4">
              <button
                onClick={confirmExit}
                className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition font-medium shadow-lg"
              >
                Exit
              </button>

              <button
                onClick={() => setShowExitModal(false)}
                className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
