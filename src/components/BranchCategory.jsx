import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import {
  FiSearch,
  FiPlus,
  FiFilter,
  FiDownload,
  FiEye,
  FiEdit,
  FiTrash2,
  FiImage,
  FiLoader,
  FiX,
  FiFileText,
  FiDatabase
} from 'react-icons/fi';

// Relative API base — works on localhost AND your server
const API_BASE = '/api';

const BranchCategory = () => {
  const { branchId, categoryId } = useParams();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState({});
  const [categoryName, setCategoryName] = useState('');
  const [branchName, setBranchName] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState({ current: 0, total: 0, status: '' });
  const [imageModal, setImageModal] = useState({ open: false, images: [], currentIndex: 0 });

  useEffect(() => {
    fetchItems();
    fetchCategoryDetails();
    fetchBranchDetails();
  }, [branchId, categoryId]);

  const fetchItems = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      let url = `${API_BASE}/categories/branches/${branchId}/categories/${categoryId}/items`;
      if (searchTerm) {
        url += `?search=${encodeURIComponent(searchTerm)}`;
      }
      
      const response = await fetch(url, {
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch items: ${response.status}`);
      }
      
      const data = await response.json();
      
      const processedItems = (data.data?.items || data.items || []).map(item => ({
        ...item,
        images: Array.isArray(item.images) ? item.images : [],
        processedImages: processItemImages(item.images)
      }));
      
      setItems(processedItems);
      setStats(data.data?.stats || data.stats || {});
    } catch (error) {
      console.error('Error fetching items:', error);
      await fetchAlternativeItems();
    } finally {
      setLoading(false);
    }
  };

  const fetchAlternativeItems = async () => {
    try {
      let url = `${API_BASE}/items/search?branch=${branchId}&category=${categoryId}`;
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(url, {
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        const processedItems = (data.data || []).map(item => ({
          ...item,
          images: Array.isArray(item.images) ? item.images : [],
          processedImages: processItemImages(item.images)
        }));
        
        setItems(processedItems);
        const totalItems = data.data?.length || 0;
        const totalQuantity = data.data?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0;
        const lowStock = data.data?.filter(item => (item.quantity || 0) <= 5 && (item.quantity || 0) > 0).length || 0;
        const newItems = data.data?.filter(item => item.item_condition === 'new').length || 0;
        
        setStats({
          total_items: totalItems,
          total_quantity: totalQuantity,
          low_stock: lowStock,
          new_items: newItems
        });
      }
    } catch (error) {
      console.error('Alternative fetch also failed:', error);
    }
  };

  const processItemImages = (images) => {
    if (!images || !Array.isArray(images)) {
      return [];
    }
    
    return images.map(image => {
      if (typeof image === 'string') {
        return { path: image };
      }
      return image;
    }).filter(img => img.path).map(img => {
      const path = img.path;
      const imageUrl = getImageUrl(path);
      const thumbnailUrl = getThumbnailUrl(path);
      
      return {
        ...img,
        imageUrl,
        thumbnailUrl,
        filename: path.split('/').pop() || path,
        extension: path.split('.').pop()?.toLowerCase() || 'jpg'
      };
    });
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    
    const cleanPath = imagePath.replace(/^\/?uploads\//, '');
    return `/uploads/${cleanPath}`;
  };

  const getThumbnailUrl = (imagePath) => {
    if (!imagePath) return null;
    
    const cleanPath = imagePath.replace(/^\/?uploads\//, '');
    return `/uploads/thumbnails/${cleanPath}`;
  };

  const fetchCategoryDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`${API_BASE}/categories/${categoryId}`, {
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setCategoryName(data.data?.name || data.name || categoryId);
      } else {
        setCategoryName(categoryId);
      }
    } catch (error) {
      console.error('Error fetching category details:', error);
      setCategoryName(categoryId);
    }
  };

  const fetchBranchDetails = async () => {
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
      console.error('Error fetching branch details:', error);
      setBranchName(branchId.toUpperCase());
    }
  };

  const handleAddItem = () => {
    navigate(`/branches/${branchId}/categories/${categoryId}/add`);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchItems();
  };

  const handleViewItem = (itemId) => {
    navigate(`/items/${itemId}`);
  };

  const handleEditItem = (itemId) => {
    navigate(`/items/${itemId}/edit`);
  };

  const handleDeleteItem = async (itemId) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/items/${itemId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          setItems(items.filter(item => item.id !== itemId));
          alert('Item deleted successfully');
          fetchItems();
        } else {
          const errorData = await response.json();
          alert(`Failed to delete item: ${errorData.message}`);
        }
      } catch (error) {
        console.error('Error deleting item:', error);
        alert('Error deleting item');
      }
    }
  };

  const handleViewImages = (item, index = 0) => {
    if (item.processedImages && item.processedImages.length > 0) {
      setImageModal({
        open: true,
        images: item.processedImages,
        currentIndex: index,
        itemName: item.item_name
      });
    }
  };

  const closeImageModal = () => {
    setImageModal({ open: false, images: [], currentIndex: 0 });
  };

  const nextImage = () => {
    if (imageModal.currentIndex < imageModal.images.length - 1) {
      setImageModal(prev => ({
        ...prev,
        currentIndex: prev.currentIndex + 1
      }));
    }
  };

  const prevImage = () => {
    if (imageModal.currentIndex > 0) {
      setImageModal(prev => ({
        ...prev,
        currentIndex: prev.currentIndex - 1
      }));
    }
  };

  const getConditionLabel = (condition) => {
    const conditions = {
      'new': 'New',
      'like-new': 'Like New',
      'good': 'Good',
      'fair': 'Fair',
      'poor': 'Poor'
    };
    return conditions[condition] || condition;
  };

  const getQuantityStatus = (quantity) => {
    if (quantity === 0) return { status: 'critical', label: 'Out of Stock' };
    if (quantity <= 5) return { status: 'low', label: 'Low Stock' };
    return { status: 'normal', label: 'In Stock' };
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      setExportProgress({ current: 0, total: 0, status: 'Preparing export...' });
      
      // Get all items
      let allItems = [...items];
      
      if (stats.total_items > items.length) {
        const token = localStorage.getItem('token');
        const headers = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        
        const response = await fetch(
          `${API_BASE}/categories/branches/${branchId}/categories/${categoryId}/items?limit=1000`,
          {
            headers: {
              ...headers,
              'Content-Type': 'application/json'
            }
          }
        );
        
        if (response.ok) {
          const data = await response.json();
          allItems = (data.data?.items || data.items || []).map(item => ({
            ...item,
            images: Array.isArray(item.images) ? item.images : [],
            processedImages: processItemImages(item.images)
          }));
        }
      }
      
      // Create ZIP file with data and images
      await createZipWithImages(allItems);
      
    } catch (error) {
      console.error('Error exporting data with images:', error);
      alert('Failed to export data with images. Please try again.');
    } finally {
      setExporting(false);
      setExportProgress({ current: 0, total: 0, status: '' });
    }
  };

  const createZipWithImages = async (items) => {
    setExportProgress({ current: 0, total: items.length, status: 'Creating export package...' });
    
    const zip = new JSZip();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const folderName = `export_${branchName}_${categoryName}_${timestamp}`;
    
    // Create data folder
    const dataFolder = zip.folder(`${folderName}/data`);
    
    // 1. Create CSV file
    const csvContent = convertToCSV(items);
    dataFolder.file(`${branchName}_${categoryName}_inventory.csv`, csvContent);
    
    // 2. Create JSON file (for structured data)
    const jsonData = items.map(item => ({
      id: item.id,
      item_name: item.item_name,
      description: item.description,
      category: categoryName,
      branch: branchName,
      condition: getConditionLabel(item.item_condition || item.condition),
      quantity: item.quantity || 0,
      status: getQuantityStatus(item.quantity || 0).label,
      images_count: (item.images || []).length,
      last_updated: item.last_updated,
      created_at: item.created_at,
      images: (item.images || []).map(img => typeof img === 'string' ? img : img.path)
    }));
    
    dataFolder.file(`${branchName}_${categoryName}_inventory.json`, JSON.stringify(jsonData, null, 2));
    
    // 3. Create README file
    const readmeContent = `
# Export Data - ${branchName} / ${categoryName}
Generated: ${new Date().toLocaleString()}

## Files included:
1. inventory.csv - Tabular data in CSV format
2. inventory.json - Structured data in JSON format
3. images/ - Folder containing all item images

## Total Items: ${items.length}
## Total Images: ${items.reduce((sum, item) => sum + (item.images?.length || 0), 0)}

## Notes:
- Images are organized in folders by item ID
- Each image is named with its original filename
- The CSV file includes relative paths to images
    `;
    
    dataFolder.file('README.txt', readmeContent.trim());
    
    // 4. Create images folder structure
    const imagesFolder = zip.folder(`${folderName}/images`);
    let downloadedImages = 0;
    const totalImages = items.reduce((sum, item) => sum + (item.images?.length || 0), 0);
    
    if (totalImages > 0) {
      setExportProgress({ 
        current: 0, 
        total: totalImages, 
        status: `Downloading ${totalImages} images...` 
      });
      
      // Download images in batches to avoid overwhelming the server
      const batchSize = 3;
      for (let i = 0; i < items.length; i += batchSize) {
        const batch = items.slice(i, i + batchSize);
        const promises = [];
        
        for (const item of batch) {
          if (item.images && item.images.length > 0) {
            const itemFolder = imagesFolder.folder(`item_${item.id}_${item.item_name.replace(/[^a-z0-9]/gi, '_')}`);
            
            for (let imgIndex = 0; imgIndex < item.images.length; imgIndex++) {
              const image = item.images[imgIndex];
              const path = typeof image === 'string' ? image : image.path;
              const imageUrl = getImageUrl(path);
              
              if (imageUrl) {
                const promise = fetchImageAsBlob(imageUrl)
                  .then(blob => {
                    if (blob) {
                      const filename = path.split('/').pop() || `image_${imgIndex + 1}.jpg`;
                      itemFolder.file(filename, blob);
                      downloadedImages++;
                      setExportProgress(prev => ({ 
                        ...prev, 
                        current: downloadedImages,
                        status: `Downloaded ${downloadedImages}/${totalImages} images...`
                      }));
                    }
                  })
                  .catch(error => {
                    console.warn(`Failed to download image: ${imageUrl}`, error);
                  });
                
                promises.push(promise);
              }
            }
          }
        }
        
        // Wait for current batch to complete
        await Promise.all(promises);
      }
    }
    
    // 5. Generate and download ZIP
    setExportProgress({ current: totalImages, total: totalImages, status: 'Creating final ZIP file...' });
    
    try {
      const content = await zip.generateAsync({ 
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 }
      });
      
      saveAs(content, `${folderName}.zip`);
      alert(`Export completed successfully!\n\nDownloaded: ${downloadedImages} images\nTotal items: ${items.length}`);
    } catch (error) {
      console.error('Error generating ZIP:', error);
      throw error;
    }
  };

  const fetchImageAsBlob = async (url) => {
    try {
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(url, { headers });
      
      if (!response.ok) {
        console.warn(`Failed to fetch image: ${url} - Status: ${response.status}`);
        return null;
      }
      
      return await response.blob();
    } catch (error) {
      console.warn(`Error fetching image ${url}:`, error);
      return null;
    }
  };

  const convertToCSV = (data) => {
    if (!data || data.length === 0) {
      return '';
    }

    const headers = [
      'Item ID',
      'Item Name',
      'Description',
      'Category',
      'Branch',
      'Condition',
      'Quantity',
      'Status',
      'Images Count',
      'Image Filenames',
      'Image Paths',
      'Last Updated',
      'Created At'
    ];

    const rows = data.map(item => {
      const quantityStatus = getQuantityStatus(item.quantity || 0);
      const imagePaths = (item.images || []).map(img => 
        typeof img === 'string' ? img : img.path
      ).filter(Boolean);
      
      const imageFilenames = imagePaths.map(path => path.split('/').pop());
      
      return [
        `"${item.id || ''}"`,
        `"${item.item_name || ''}"`,
        `"${(item.description || '').replace(/"/g, '""')}"`,
        `"${categoryName}"`,
        `"${branchName}"`,
        `"${getConditionLabel(item.item_condition || item.condition)}"`,
        `"${item.quantity || 0}"`,
        `"${quantityStatus.label}"`,
        `"${item.images ? item.images.length : 0}"`,
        `"${imageFilenames.join('; ')}"`,
        `"${imagePaths.join('; ')}"`,
        `"${item.last_updated ? new Date(item.last_updated).toLocaleString() : 'N/A'}"`,
        `"${item.created_at ? new Date(item.created_at).toLocaleString() : 'N/A'}"`
      ].join(',');
    });

    return [headers.join(','), ...rows].join('\n');
  };

  if (loading) {
    return (
      <div className="branch-category-page">
        <div className="loading">
          <FiLoader className="spinner" />
          <p>Loading items...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="branch-category-page">
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <div className="breadcrumb-item">
          <a href="/branches">Branches</a>
        </div>
        <div className="breadcrumb-item">
          <a href={`/branches/${branchId}/categories`}>
            {branchName}
          </a>
        </div>
        <div className="breadcrumb-item active">
          {categoryName}
        </div>
      </div>

      {/* Page Header */}
      <div className="page-header">
        <div className="header-left">
          <h1>{branchName} - {categoryName}</h1>
          <p className="subtitle">Manage inventory items in this category</p>
        </div>
        
        <div className="header-actions">
          <form onSubmit={handleSearchSubmit} className="search-box">
            <FiSearch className="search-icon" />
            <input 
              type="text" 
              className="search-input"
              placeholder="Search items..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </form>
          
          <button className="btn-primary" onClick={handleAddItem}>
            <FiPlus /> Add New Item
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="category-overview">
        <div className="overview-stats">
          <div className="stat-card">
            <div className="stat-value">{stats.total_items || 0}</div>
            <div className="stat-label">Total Items</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {stats.total_quantity || 0}
            </div>
            <div className="stat-label">Total Quantity</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {stats.low_stock || 0}
            </div>
            <div className="stat-label">Low Stock Items</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {stats.new_items || 0}
            </div>
            <div className="stat-label">New Items</div>
          </div>
        </div>
      </div>

      {/* Items List */}
      <div className="items-list">
        <div className="list-header">
          <h2>Items List ({items.length})</h2>
          <div className="list-actions">
            <button className="filter-btn">
              <FiFilter /> Filter
            </button>
            <button 
              className="export-btn" 
              onClick={handleExport}
              disabled={exporting || items.length === 0}
            >
              {exporting ? (
                <>
                  <FiLoader className="spinner" /> Exporting...
                </>
              ) : (
                <>
                  <FiDownload /> Export with Images ({items.length} items)
                </>
              )}
            </button>
          </div>
        </div>
        
        {/* Export Progress Modal */}
        {exporting && (
          <div className="export-progress-modal">
            <div className="export-progress-content">
              <h3>
                <FiDownload /> Exporting Data with Images
              </h3>
              <div className="progress-info">
                <div className="progress-status">{exportProgress.status}</div>
                <div className="progress-count">
                  {exportProgress.current} / {exportProgress.total} images
                </div>
              </div>
              {exportProgress.total > 0 && (
                <div className="progress-bar-container">
                  <div 
                    className="progress-bar" 
                    style={{ 
                      width: `${(exportProgress.current / exportProgress.total) * 100}%` 
                    }}
                  />
                </div>
              )}
              <div className="export-stats">
                <div>
                  <FiDatabase /> Total items: {items.length}
                </div>
                <div>
                  <FiImage /> Total images: {items.reduce((sum, item) => sum + (item.images?.length || 0), 0)}
                </div>
                <div>
                  <FiFileText /> Files will be saved in ZIP format
                </div>
              </div>
            </div>
          </div>
        )}
        
        {items.length === 0 ? (
          <div className="no-items">
            <p>No items found in this category.</p>
            <button className="btn-primary" onClick={handleAddItem}>
              <FiPlus /> Add First Item
            </button>
          </div>
        ) : (
          <table className="items-table">
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Description</th>
                <th>Condition</th>
                <th>Quantity</th>
                <th>Last Updated</th>
                <th>Images</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const quantityStatus = getQuantityStatus(item.quantity || 0);
                const processedImages = item.processedImages || [];
                const imageCount = processedImages.length;
                
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="item-name">{item.item_name}</div>
                    </td>
                    <td>
                      <div className="item-description">
                        {item.description || 'No description'}
                      </div>
                    </td>
                    <td>
                      <span className={`condition-badge ${item.item_condition || item.condition}`}>
                        {getConditionLabel(item.item_condition || item.condition)}
                      </span>
                    </td>
                    <td>
                      <div className={`quantity-cell ${quantityStatus.status}-stock`}>
                        <div className="quantity-value">{item.quantity || 0}</div>
                        <div className="quantity-status">{quantityStatus.label}</div>
                      </div>
                    </td>
                    <td>
                      {item.last_updated ? 
                        new Date(item.last_updated).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        }) : 
                        'N/A'
                      }
                    </td>
                    <td>
                      <div className="item-images-cell">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <FiImage style={{ flexShrink: 0 }} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            {imageCount > 0 ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ marginRight: '0.5rem' }}>
                                  {imageCount} image{imageCount !== 1 ? 's' : ''}
                                </span>
                                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                                  {processedImages.slice(0, 3).map((img, idx) => (
                                    <div 
                                      key={idx}
                                      className="thumbnail-wrapper"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleViewImages(item, idx);
                                      }}
                                      title="Click to view image"
                                      style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '4px',
                                        overflow: 'hidden',
                                        border: '1px solid #e5e7eb',
                                        cursor: 'pointer',
                                        position: 'relative',
                                        background: '#f9fafb'
                                      }}
                                    >
                                      <img 
                                        src={img.thumbnailUrl || img.imageUrl} 
                                        alt={`${item.item_name} ${idx + 1}`}
                                        style={{
                                          width: '100%',
                                          height: '100%',
                                          objectFit: 'cover'
                                        }}
                                        onError={(e) => {
                                          e.target.style.display = 'none';
                                          e.target.parentElement.innerHTML = `
                                            <div style="
                                              width: 100%;
                                              height: 100%;
                                              display: flex;
                                              align-items: center;
                                              justify-content: center;
                                              background: #f3f4f6;
                                              color: #6b7280;
                                              font-size: 10px;
                                            ">
                                              <FiImage />
                                            </div>
                                          `;
                                        }}
                                      />
                                    </div>
                                  ))}
                                  {imageCount > 3 && (
                                    <div 
                                      className="more-thumbnails"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleViewImages(item);
                                      }}
                                      style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '4px',
                                        background: '#e5e7eb',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        fontSize: '12px',
                                        color: '#6b7280',
                                        fontWeight: 'bold'
                                      }}
                                    >
                                      +{imageCount - 3}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <span>0 images</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-icon" 
                          title="View"
                          onClick={() => handleViewItem(item.id)}
                        >
                          <FiEye />
                        </button>
                        <button 
                          className="btn-icon" 
                          title="Edit"
                          onClick={() => handleEditItem(item.id)}
                        >
                          <FiEdit />
                        </button>
                        <button 
                          className="btn-icon danger" 
                          title="Delete"
                          onClick={() => handleDeleteItem(item.id)}
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Image Modal */}
      {imageModal.open && (
        <div className="image-modal-overlay" onClick={closeImageModal}>
          <div className="image-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="image-modal-header">
              <h3>{imageModal.itemName}</h3>
              <button className="close-modal-btn" onClick={closeImageModal}>
                <FiX />
              </button>
            </div>
            
            <div className="image-modal-body">
              <div className="main-image-container">
                <button 
                  className="nav-btn prev-btn" 
                  onClick={prevImage}
                  disabled={imageModal.currentIndex === 0}
                >
                  ‹
                </button>
                
                <div className="main-image-wrapper">
                  {imageModal.images[imageModal.currentIndex] && (
                    <img 
                      src={imageModal.images[imageModal.currentIndex].imageUrl}
                      alt={`${imageModal.itemName} - ${imageModal.currentIndex + 1}`}
                      className="main-image"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentElement.innerHTML = `
                          <div style="
                            width: 100%;
                            height: 100%;
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            justify-content: center;
                            background: #f3f4f6;
                            color: #6b7280;
                          ">
                            <FiImage size={48} />
                            <div style="margin-top: 1rem; font-size: 14px;">
                              Failed to load image
                            </div>
                            <div style="margin-top: 0.5rem; font-size: 12px; color: #9ca3af;">
                              ${imageModal.images[imageModal.currentIndex].path}
                            </div>
                          </div>
                        `;
                      }}
                    />
                  )}
                </div>
                
                <button 
                  className="nav-btn next-btn" 
                  onClick={nextImage}
                  disabled={imageModal.currentIndex === imageModal.images.length - 1}
                >
                  ›
                </button>
              </div>
              
              <div className="image-counter">
                {imageModal.currentIndex + 1} / {imageModal.images.length}
              </div>
              
              {imageModal.images.length > 1 && (
                <div className="thumbnail-strip">
                  {imageModal.images.map((img, idx) => (
                    <div 
                      key={idx}
                      className={`thumbnail-item ${idx === imageModal.currentIndex ? 'active' : ''}`}
                      onClick={() => setImageModal(prev => ({ ...prev, currentIndex: idx }))}
                    >
                      <img 
                        src={img.thumbnailUrl || img.imageUrl}
                        alt={`Thumbnail ${idx + 1}`}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.parentElement.innerHTML = `
                            <div style="
                              width: 100%;
                              height: 100%;
                              display: flex;
                              align-items: center;
                              justifyContent: center;
                              background: #f3f4f6;
                              color: #6b7280;
                              font-size: 12px;
                            ">
                              <FiImage />
                            </div>
                          `;
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add CSS for export progress and enhancements */}
      <style jsx="true">{`
        .export-progress-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.75);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2000;
          padding: 20px;
        }
        
        .export-progress-content {
          background: white;
          border-radius: 12px;
          padding: 30px;
          max-width: 500px;
          width: 100%;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }
        
        .export-progress-content h3 {
          margin: 0 0 20px 0;
          color: #1f2937;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 1.25rem;
        }
        
        .progress-info {
          margin-bottom: 15px;
        }
        
        .progress-status {
          font-weight: 500;
          color: #374151;
          margin-bottom: 5px;
        }
        
        .progress-count {
          font-size: 0.875rem;
          color: #6b7280;
        }
        
        .progress-bar-container {
          height: 8px;
          background: #e5e7eb;
          border-radius: 4px;
          overflow: hidden;
          margin-bottom: 20px;
        }
        
        .progress-bar {
          height: 100%;
          background: linear-gradient(90deg, #3b82f6, #8b5cf6);
          transition: width 0.3s ease;
          border-radius: 4px;
        }
        
        .export-stats {
          background: #f9fafb;
          padding: 15px;
          border-radius: 8px;
          font-size: 0.875rem;
          color: #4b5563;
        }
        
        .export-stats div {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }
        
        .export-stats div:last-child {
          margin-bottom: 0;
        }
        
        /* Existing image modal styles */
        .image-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.75);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 20px;
        }
        
        .image-modal-content {
          background: white;
          border-radius: 12px;
          width: 90%;
          max-width: 900px;
          max-height: 90vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        
        .image-modal-header {
          padding: 20px;
          border-bottom: 1px solid #e5e7eb;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #f9fafb;
        }
        
        .image-modal-header h3 {
          margin: 0;
          color: #1f2937;
        }
        
        .close-modal-btn {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #6b7280;
          padding: 4px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .close-modal-btn:hover {
          background: #ef4444;
          color: white;
        }
        
        .image-modal-body {
          padding: 20px;
          flex: 1;
          overflow: auto;
        }
        
        .main-image-container {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 20px;
        }
        
        .main-image-wrapper {
          flex: 1;
          height: 400px;
          background: #f9fafb;
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .main-image {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }
        
        .nav-btn {
          background: rgba(255, 255, 255, 0.9);
          border: 1px solid #e5e7eb;
          border-radius: 50%;
          width: 50px;
          height: 50px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 24px;
          color: #374151;
          transition: all 0.2s;
        }
        
        .nav-btn:hover:not(:disabled) {
          background: #3b82f6;
          color: white;
          border-color: #3b82f6;
        }
        
        .nav-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .image-counter {
          text-align: center;
          color: #6b7280;
          margin-bottom: 20px;
        }
        
        .thumbnail-strip {
          display: flex;
          gap: 10px;
          justify-content: center;
          margin-bottom: 20px;
          padding: 10px;
          overflow-x: auto;
        }
        
        .thumbnail-item {
          width: 80px;
          height: 80px;
          border-radius: 6px;
          overflow: hidden;
          cursor: pointer;
          border: 2px solid transparent;
          flex-shrink: 0;
        }
        
        .thumbnail-item.active {
          border-color: #3b82f6;
        }
        
        .thumbnail-item img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .item-images-cell .thumbnail-wrapper {
          transition: transform 0.2s, box-shadow 0.2s;
        }
        
        .item-images-cell .thumbnail-wrapper:hover {
          transform: scale(1.05);
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          border-color: #3b82f6;
        }
      `}</style>
    </div>
  );
};

export default BranchCategory;