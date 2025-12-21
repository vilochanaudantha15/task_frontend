import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FiGrid,
  FiTool,
  FiHome,
  FiPackage,
  FiPlus,
  FiBarChart2,
  FiSearch,
  FiLoader
} from 'react-icons/fi';
import { HiOutlineLightningBolt } from 'react-icons/hi';

// Relative API base — works on localhost AND your server
const API_BASE = '/api';

const Category = () => {
  const { branchId } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [branchName, setBranchName] = useState('');

  useEffect(() => {
    fetchCategories();
    fetchBranchName();
  }, [branchId]);

  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      // CORRECTED URL: Use branch ID, not name
      const response = await fetch(`${API_BASE}/branches/${branchId}/categories`, {
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        }
      });
      
      let data;
      if (response.ok) {
        data = await response.json();
        setCategories(data.data || data || []);
      } else {
        // Try public endpoint
        await fetchPublicCategories();
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      await fetchPublicCategories();
    } finally {
      setLoading(false);
    }
  };

  const fetchPublicCategories = async () => {
    try {
      const response = await fetch(`${API_BASE}/public/branches/${branchId}/categories`);
      if (response.ok) {
        const data = await response.json();
        setCategories(data.data || []);
      } else {
        setDefaultCategories();
      }
    } catch (error) {
      console.error('Error fetching public categories:', error);
      setDefaultCategories();
    }
  };

  const fetchBranchName = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`${API_BASE}/branches/${branchId}`, {
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setBranchName(data.data?.name || data.name || branchId.toUpperCase());
      } else {
        setBranchName(branchId.toUpperCase());
      }
    } catch (error) {
      console.error('Error fetching branch name:', error);
      setBranchName(branchId.toUpperCase());
    }
  };

  const setDefaultCategories = () => {
    const defaultCategories = [
      {
        id: '1',
        name: 'Electrical Equipments',
        description: 'Transformers, generators, switchgear, circuit breakers, and other electrical components',
        stats: { 
          item_count: '342', 
          total_quantity: '1,250',
          low_stock_count: '12'
        }
      },
      {
        id: '2',
        name: 'Machine Tools',
        description: 'Lathes, milling machines, drills, grinders, and other industrial machinery',
        stats: { 
          item_count: '189', 
          total_quantity: '450',
          low_stock_count: '8'
        }
      },
      {
        id: '3',
        name: 'Furniture',
        description: 'Office desks, chairs, cabinets, conference tables, and storage units',
        stats: { 
          item_count: '245', 
          total_quantity: '785',
          low_stock_count: '5'
        }
      },
      {
        id: '4',
        name: 'Other',
        description: 'Miscellaneous items, consumables, safety equipment, and general supplies',
        stats: { 
          item_count: '423', 
          total_quantity: '2,340',
          low_stock_count: '15'
        }
      }
    ];
    
    setCategories(defaultCategories);
  };

  const handleCategoryClick = (categoryId) => {
    navigate(`/branches/${branchId}/categories/${categoryId}`);
  };

  const handleAddItem = (e, categoryId) => {
    e.stopPropagation();
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please login to add items');
      navigate('/login');
      return;
    }
    navigate(`/branches/${branchId}/categories/${categoryId}/add`);
  };

  const getCategoryIcon = (categoryName) => {
    if (categoryName.toLowerCase().includes('electrical')) return <HiOutlineLightningBolt />;
    if (categoryName.toLowerCase().includes('machine') || categoryName.toLowerCase().includes('tool')) return <FiTool />;
    if (categoryName.toLowerCase().includes('furniture')) return <FiHome />;
    return <FiPackage />;
  };

  const getGradientColors = (index) => {
    const gradients = [
      { start: '#3b82f6', end: '#8b5cf6' },
      { start: '#10b981', end: '#34d399' },
      { start: '#f59e0b', end: '#fbbf24' },
      { start: '#8b5cf6', end: '#d946ef' },
      { start: '#06b6d4', end: '#3b82f6' },
      { start: '#f59e0b', end: '#f97316' }
    ];
    return gradients[index % gradients.length];
  };

  if (loading) {
    return (
      <div className="category-page">
        <div className="breadcrumb">
          <div className="breadcrumb-item">
            <a href="/branches">Branches</a>
          </div>
          <div className="breadcrumb-item active">
            Loading...
          </div>
        </div>
        <div className="loading">
          <FiLoader className="spinner" />
          <p>Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="category-page">
      <div className="breadcrumb">
        <div className="breadcrumb-item">
          <a href="/branches">Branches</a>
        </div>
        <div className="breadcrumb-item active">
          {branchName}
        </div>
      </div>

      <div className="page-header">
        <h1>{branchName} - Inventory Categories</h1>
        <p className="subtitle">Select a category to view or manage items</p>
      </div>

      <div className="categories-grid">
        {categories.map((category, index) => {
          const colors = getGradientColors(index);
          return (
            <div
              key={category.id}
              className="category-card"
              style={{
                '--gradient-start': colors.start,
                '--gradient-end': colors.end
              }}
              onClick={() => handleCategoryClick(category.id)}
            >
              <div 
                className="category-icon"
                style={{ background: colors.start }}
              >
                {getCategoryIcon(category.name)}
              </div>
              
              <h3 className="category-name">{category.name}</h3>
              
              <p className="category-description">{category.description}</p>
              
              <div className="category-stats">
                <div className="stat">
                  <span className="stat-value">{category.stats?.item_count || category.item_count || 0}</span>
                  <span className="stat-label">Items</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{category.stats?.total_quantity || 0}</span>
                  <span className="stat-label">Quantity</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{category.stats?.low_stock_count || 0}</span>
                  <span className="stat-label">Low Stock</span>
                </div>
              </div>
              
              <button 
                className="action-button"
                onClick={(e) => handleAddItem(e, category.id)}
              >
                <FiPlus style={{ marginRight: '0.5rem' }} />
                Add New Item
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Category;