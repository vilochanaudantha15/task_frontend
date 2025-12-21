import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FiArrowLeft,
  FiEdit,
  FiTrash2,
  FiImage,
  FiPackage,
  FiHash,
  FiFileText,
  FiCalendar,
  FiUser,
  FiHome,
  FiGrid,
  FiLoader,
  FiAlertCircle,
  FiRefreshCw
} from 'react-icons/fi';

// Relative API base — works on localhost AND your server
const API_BASE = '/api';

const ItemView = () => {
  const { itemId } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [imageError, setImageError] = useState({});
  const [debugInfo, setDebugInfo] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 1024);

  useEffect(() => {
    fetchItem();
    
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 1024);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [itemId]);

  const fetchItem = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`${API_BASE}/items/${itemId}`, {
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch item: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Fetched item data:', data);
      setItem(data.data || data);
    } catch (error) {
      console.error('Error fetching item:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkImageExists = async (imagePath) => {
    if (!imagePath) return false;
    
    try {
      const filename = imagePath.replace('/uploads/', '').replace('uploads/', '');
      const response = await fetch(`${API_BASE}/debug/file-check?filename=${filename}`);
      const data = await response.json();
      
      setDebugInfo({
        filename,
        exists: data.exists,
        filePath: data.filePath,
        allFiles: data.allFiles
      });
      
      return data.exists;
    } catch (error) {
      console.error('Error checking image:', error);
      return false;
    }
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    
    // If path is already a full URL, return it
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    
    // Remove leading /uploads/ if present
    const cleanPath = imagePath.replace(/^\/?uploads\//, '');
    
    // Construct URL - use relative path
    return `/uploads/${cleanPath}`;
  };

  const handleImageError = async (imageIndex, imagePath) => {
    console.error(`Image failed to load: ${imagePath}`);
    
    // Check if image actually exists
    const exists = await checkImageExists(imagePath);
    
    setImageError(prev => ({ 
      ...prev, 
      [imageIndex]: { 
        path: imagePath,
        exists,
        timestamp: new Date().toISOString()
      }
    }));
  };

  const fixMissingImage = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/items/${itemId}/fix-images`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        alert(data.message || 'Image fixed successfully');
        fetchItem(); // Refresh item data
        setImageError({}); // Clear errors
      } else {
        alert('Failed to fix image');
      }
    } catch (error) {
      console.error('Error fixing image:', error);
      alert('Error fixing image');
    }
  };

  const handleBack = () => {
    if (item?.branch_id && item?.category_id) {
      navigate(`/branches/${item.branch_id}/categories/${item.category_id}`);
    } else {
      navigate(-1);
    }
  };

  const handleEdit = () => {
    navigate(`/items/${itemId}/edit`);
  };

  const handleDelete = async () => {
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
          alert('Item deleted successfully');
          handleBack();
        } else {
          alert('Failed to delete item');
        }
      } catch (error) {
        console.error('Error deleting item:', error);
        alert('Error deleting item');
      }
    }
  };

  const getConditionLabel = (condition) => {
    const conditions = {
      'new': { label: 'New', color: '#10b981' },
      'like-new': { label: 'Like New', color: '#3b82f6' },
      'good': { label: 'Good', color: '#8b5cf6' },
      'fair': { label: 'Fair', color: '#f59e0b' },
      'poor': { label: 'Poor', color: '#ef4444' }
    };
    return conditions[condition] || { label: condition, color: '#6b7280' };
  };

  if (loading) {
    return (
      <div style={{ 
        padding: '2rem', 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '50vh',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        <FiLoader style={{ 
          fontSize: '3rem', 
          animation: 'spin 1s linear infinite',
          color: '#3b82f6'
        }} />
        <p style={{ color: '#6b7280' }}>Loading item details...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!item) {
    return (
      <div style={{ padding: '2rem' }}>
        <button 
          onClick={handleBack}
          style={{
            padding: '0.5rem 1rem',
            background: '#f3f4f6',
            border: '1px solid #d1d5db',
            borderRadius: '0.375rem',
            color: '#4b5563',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '2rem'
          }}
        >
          <FiArrowLeft /> Back
        </button>
        <div style={{ 
          textAlign: 'center', 
          padding: '4rem 2rem',
          background: '#f9fafb',
          borderRadius: '0.5rem'
        }}>
          <FiAlertCircle style={{ fontSize: '3rem', color: '#9ca3af', marginBottom: '1rem' }} />
          <h2 style={{ color: '#374151', marginBottom: '0.5rem' }}>Item not found</h2>
          <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
            The item you're looking for doesn't exist or has been removed.
          </p>
          <button 
            onClick={handleBack}
            style={{
              padding: '0.75rem 1.5rem',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const conditionInfo = getConditionLabel(item.item_condition);
  const images = Array.isArray(item.images) ? item.images : [];
  const quantity = item.quantity || 0;
  const stockStatus = quantity === 0 ? 'critical' : quantity <= 5 ? 'low' : 'normal';
  const stockStatusLabels = {
    critical: { label: 'Out of Stock', color: '#ef4444' },
    low: { label: 'Low Stock', color: '#f59e0b' },
    normal: { label: 'In Stock', color: '#10b981' }
  };

  return (
    <div style={{ 
      padding: '2rem', 
      maxWidth: '1400px', 
      margin: '0 auto',
      '@media (max-width: 768px)': {
        padding: '1rem'
      }
    }}>
      {/* Breadcrumb */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '0.5rem',
        marginBottom: '2rem',
        fontSize: '0.875rem',
        color: '#6b7280',
        flexWrap: 'wrap'
      }}>
        <a href="/branches" style={{ color: '#3b82f6', textDecoration: 'none' }}>Branches</a>
        <span style={{ color: '#9ca3af' }}>›</span>
        {item.branch_id && (
          <>
            <a 
              href={`/branches/${item.branch_id}/categories`}
              style={{ color: '#3b82f6', textDecoration: 'none' }}
            >
              {item.branch_name || `Branch ${item.branch_id}`}
            </a>
            <span style={{ color: '#9ca3af' }}>›</span>
          </>
        )}
        {item.category_id && (
          <>
            <a 
              href={`/branches/${item.branch_id}/categories/${item.category_id}`}
              style={{ color: '#3b82f6', textDecoration: 'none' }}
            >
              {item.category_name || `Category ${item.category_id}`}
            </a>
            <span style={{ color: '#9ca3af' }}>›</span>
          </>
        )}
        <span style={{ color: '#374151', fontWeight: '500' }}>
          {item.item_name}
        </span>
      </div>

      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'flex-start',
        marginBottom: '2rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid #e5e7eb',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ flex: 1 }}>
          <h1 style={{ 
            fontSize: '2rem', 
            fontWeight: '700', 
            color: '#1f2937', 
            margin: 0,
            '@media (max-width: 768px)': {
              fontSize: '1.5rem'
            }
          }}>
            {item.item_name}
          </h1>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '1rem', 
            marginTop: '0.5rem',
            flexWrap: 'wrap'
          }}>
            <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>
              ID: {item.id}
            </span>
            {item.branch_name && (
              <span style={{ 
                color: '#6b7280', 
                fontSize: '0.875rem',
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.25rem'
              }}>
                <FiHome size={14} /> {item.branch_name}
              </span>
            )}
            {item.category_name && (
              <span style={{ 
                color: '#6b7280', 
                fontSize: '0.875rem',
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.25rem'
              }}>
                <FiGrid size={14} /> {item.category_name}
              </span>
            )}
          </div>
        </div>
        
        <div style={{ 
          display: 'flex', 
          gap: '0.75rem',
          flexWrap: 'wrap'
        }}>
          <button 
            onClick={handleBack}
            style={{
              padding: '0.625rem 1.25rem',
              background: 'white',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              color: '#374151',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <FiArrowLeft /> Back
          </button>
          <button 
            onClick={handleEdit}
            style={{
              padding: '0.625rem 1.25rem',
              background: '#3b82f6',
              border: 'none',
              borderRadius: '0.5rem',
              color: 'white',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <FiEdit /> Edit Item
          </button>
          <button 
            onClick={handleDelete}
            style={{
              padding: '0.625rem 1.25rem',
              background: 'white',
              border: '1px solid #ef4444',
              borderRadius: '0.5rem',
              color: '#ef4444',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <FiTrash2 /> Delete
          </button>
        </div>
      </div>

      {/* Main Content - Responsive grid */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
        gap: '2rem'
      }}>
        {/* Images Section */}
        <div>
          {images.length > 0 ? (
            <>
              {/* Main Image */}
              <div style={{
                background: '#f9fafb',
                borderRadius: '0.75rem',
                overflow: 'hidden',
                border: '1px solid #e5e7eb',
                marginBottom: '1rem',
                position: 'relative',
                minHeight: isMobile ? '300px' : '400px'
              }}>
                {!imageError[activeImage] ? (
                  <img 
                    src={getImageUrl(images[activeImage]?.path)} 
                    alt={item.item_name}
                    style={{
                      width: '100%',
                      height: isMobile ? '300px' : '400px',
                      objectFit: 'contain',
                      display: 'block'
                    }}
                    onError={() => handleImageError(activeImage, images[activeImage]?.path)}
                  />
                ) : (
                  <div style={{
                    width: '100%',
                    height: isMobile ? '300px' : '400px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    color: '#6b7280',
                    background: '#f1f5f9',
                    padding: '2rem',
                    textAlign: 'center'
                  }}>
                    <FiAlertCircle style={{ fontSize: '3rem', marginBottom: '1rem', color: '#ef4444' }} />
                    <h3 style={{ margin: '0 0 0.5rem 0', color: '#374151' }}>
                      Image Not Found
                    </h3>
                    <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>
                      The image file doesn't exist on the server.
                    </p>
                    
                    <div style={{ 
                      background: '#fee2e2', 
                      padding: '1rem', 
                      borderRadius: '0.375rem',
                      marginBottom: '1rem',
                      textAlign: 'left',
                      fontSize: '0.75rem'
                    }}>
                      <div><strong>Image Path:</strong> {imageError[activeImage]?.path}</div>
                      <div><strong>Expected at:</strong> /uploads/{images[activeImage]?.path?.replace(/^\/?uploads\//, '')}</div>
                      <div><strong>Status:</strong> {imageError[activeImage]?.exists ? 'File exists' : 'File missing'}</div>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <button 
                        onClick={() => {
                          // Try reloading the image
                          setImageError(prev => ({ ...prev, [activeImage]: false }));
                        }}
                        style={{
                          padding: '0.5rem 1rem',
                          background: '#3b82f6',
                          color: 'white',
                          border: 'none',
                          borderRadius: '0.375rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}
                      >
                        <FiRefreshCw /> Retry
                      </button>
                      
                      <button 
                        onClick={fixMissingImage}
                        style={{
                          padding: '0.5rem 1rem',
                          background: '#10b981',
                          color: 'white',
                          border: 'none',
                          borderRadius: '0.375rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}
                      >
                        <FiImage /> Fix Image Reference
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Thumbnails */}
              {images.length > 1 && (
                <div style={{ 
                  display: 'flex', 
                  gap: '0.5rem', 
                  overflowX: 'auto',
                  padding: '0.5rem 0'
                }}>
                  {images.map((image, index) => (
                    <div 
                      key={index}
                      onClick={() => setActiveImage(index)}
                      style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '0.5rem',
                        overflow: 'hidden',
                        border: `2px solid ${activeImage === index ? '#3b82f6' : imageError[index] ? '#ef4444' : 'transparent'}`,
                        cursor: 'pointer',
                        flexShrink: 0,
                        transition: 'all 0.2s',
                        background: '#f9fafb',
                        position: 'relative'
                      }}
                    >
                      {!imageError[index] ? (
                        <img 
                          src={getImageUrl(image.path)} 
                          alt={`${item.item_name} - ${index + 1}`}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                          }}
                          onError={() => handleImageError(index, image.path)}
                        />
                      ) : (
                        <div style={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          alignItems: 'center',
                          background: '#fee2e2',
                          color: '#ef4444',
                          padding: '0.25rem',
                          textAlign: 'center'
                        }}>
                          <FiAlertCircle size={16} />
                          <small style={{ fontSize: '0.6rem', marginTop: '0.25rem' }}>
                            Missing
                          </small>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div style={{
              background: '#f9fafb',
              borderRadius: '0.75rem',
              border: '2px dashed #d1d5db',
              padding: '3rem',
              textAlign: 'center',
              color: '#6b7280',
              minHeight: isMobile ? '300px' : '400px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center'
            }}>
              <FiImage style={{ fontSize: '4rem', marginBottom: '1rem', opacity: 0.5 }} />
              <p style={{ margin: 0, fontSize: '1rem' }}>No images available</p>
            </div>
          )}
        </div>

        {/* Details Section */}
        <div>
          {/* Item Information */}
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ 
              fontSize: '1.25rem', 
              fontWeight: '600', 
              color: '#1f2937', 
              marginBottom: '1rem',
              paddingBottom: '0.5rem',
              borderBottom: '1px solid #e5e7eb'
            }}>
              Item Information
            </h2>
            
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(250px, 1fr))', 
              gap: '1rem'
            }}>
              {/* Item Name */}
              <div style={{ 
                display: 'flex', 
                gap: '1rem', 
                alignItems: 'flex-start',
                padding: '1rem',
                background: '#f9fafb',
                borderRadius: '0.5rem',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: '#e0e7ff',
                  borderRadius: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4f46e5',
                  flexShrink: 0
                }}>
                  <FiPackage />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                    Name
                  </div>
                  <div style={{ fontSize: '1rem', color: '#1f2937', fontWeight: '500' }}>
                    {item.item_name}
                  </div>
                </div>
              </div>
              
              {/* Quantity */}
              <div style={{ 
                display: 'flex', 
                gap: '1rem', 
                alignItems: 'flex-start',
                padding: '1rem',
                background: '#f9fafb',
                borderRadius: '0.5rem',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: '#e0e7ff',
                  borderRadius: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4f46e5',
                  flexShrink: 0
                }}>
                  <FiHash />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                    Quantity
                  </div>
                  <div style={{ 
                    fontSize: '1rem', 
                    color: '#1f2937', 
                    fontWeight: '500',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.25rem'
                  }}>
                    <span style={{ 
                      color: stockStatus === 'critical' ? '#ef4444' : 
                             stockStatus === 'low' ? '#f59e0b' : '#10b981',
                      fontWeight: '600'
                    }}>
                      {quantity}
                    </span>
                    <span style={{ 
                      fontSize: '0.875rem',
                      color: stockStatusLabels[stockStatus].color
                    }}>
                      {stockStatusLabels[stockStatus].label}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Condition */}
              <div style={{ 
                display: 'flex', 
                gap: '1rem', 
                alignItems: 'flex-start',
                padding: '1rem',
                background: '#f9fafb',
                borderRadius: '0.5rem',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: '#e0e7ff',
                  borderRadius: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4f46e5',
                  flexShrink: 0
                }}>
                  <FiFileText />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                    Condition
                  </div>
                  <div style={{ fontSize: '1rem', color: '#1f2937', fontWeight: '500' }}>
                    <span style={{ 
                      display: 'inline-block',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '1rem',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      backgroundColor: `${conditionInfo.color}15`,
                      color: conditionInfo.color,
                      border: `1px solid ${conditionInfo.color}`
                    }}>
                      {conditionInfo.label}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Last Updated */}
              <div style={{ 
                display: 'flex', 
                gap: '1rem', 
                alignItems: 'flex-start',
                padding: '1rem',
                background: '#f9fafb',
                borderRadius: '0.5rem',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: '#e0e7ff',
                  borderRadius: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4f46e5',
                  flexShrink: 0
                }}>
                  <FiCalendar />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                    Last Updated
                  </div>
                  <div style={{ fontSize: '1rem', color: '#1f2937', fontWeight: '500' }}>
                    {item.last_updated ? 
                      new Date(item.last_updated).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      }) : 
                      'Not available'
                    }
                  </div>
                </div>
              </div>
              
              {/* Added By (if available) */}
              {item.added_by_name && (
                <div style={{ 
                  display: 'flex', 
                  gap: '1rem', 
                  alignItems: 'flex-start',
                  padding: '1rem',
                  background: '#f9fafb',
                  borderRadius: '0.5rem',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    background: '#e0e7ff',
                    borderRadius: '0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#4f46e5',
                    flexShrink: 0
                  }}>
                    <FiUser />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                      Added By
                    </div>
                    <div style={{ fontSize: '1rem', color: '#1f2937', fontWeight: '500' }}>
                      {item.added_by_name}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <h2 style={{ 
              fontSize: '1.25rem', 
              fontWeight: '600', 
              color: '#1f2937', 
              marginBottom: '1rem',
              paddingBottom: '0.5rem',
              borderBottom: '1px solid #e5e7eb'
            }}>
              Description
            </h2>
            <div style={{
              padding: '1.5rem',
              background: '#f9fafb',
              borderRadius: '0.75rem',
              border: '1px solid #e5e7eb',
              lineHeight: '1.6',
              color: '#4b5563',
              whiteSpace: 'pre-line',
              minHeight: '120px'
            }}>
              {item.description || 'No description provided.'}
            </div>
          </div>
        </div>
      </div>

      {/* Debug Panel */}
      <div style={{ 
        marginTop: '2rem', 
        padding: '1rem', 
        background: '#f3f4f6', 
        borderRadius: '0.5rem',
        fontSize: '0.875rem',
        color: '#6b7280',
        border: '1px dashed #d1d5db'
      }}>
        <h3 style={{ marginTop: 0, color: '#374151' }}>Debug Information</h3>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '1rem' }}>
          <div>
            <strong>Item ID:</strong> {item.id}
          </div>
          <div>
            <strong>Images Count:</strong> {images.length}
          </div>
          {images.length > 0 && (
            <>
              <div>
                <strong>Active Image Path:</strong> {images[activeImage]?.path}
              </div>
              <div>
                <strong>Active Image URL:</strong> {getImageUrl(images[activeImage]?.path)}
              </div>
            </>
          )}
          {debugInfo && (
            <>
              <div>
                <strong>File Check:</strong> {debugInfo.exists ? '✅ Exists' : '❌ Missing'}
              </div>
              <div>
                <strong>Files in Uploads:</strong> {debugInfo.allFiles?.length || 0}
              </div>
            </>
          )}
        </div>
        
        <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button 
            onClick={() => window.open(`${API_BASE}/uploads/list`, '_blank')}
            style={{
              padding: '0.5rem 1rem',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              fontSize: '0.875rem'
            }}
          >
            List All Uploads
          </button>
          
          <button 
            onClick={() => window.open(`${API_BASE}/health`, '_blank')}
            style={{
              padding: '0.5rem 1rem',
              background: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              fontSize: '0.875rem'
            }}
          >
            Server Health
          </button>
          
          <button 
            onClick={() => window.open(`${API_BASE}/debug/file-check?filename=${images[activeImage]?.path?.replace(/^\/?uploads\//, '')}`, '_blank')}
            style={{
              padding: '0.5rem 1rem',
              background: '#f59e0b',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              fontSize: '0.875rem'
            }}
          >
            Debug This Image
          </button>
          
          {images.length > 0 && (
            <button 
              onClick={() => window.open(getImageUrl(images[activeImage]?.path), '_blank')}
              style={{
                padding: '0.5rem 1rem',
                background: '#8b5cf6',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.875rem'
              }}
            >
              Open Image in New Tab
            </button>
          )}
        </div>
        
        {debugInfo && debugInfo.allFiles && debugInfo.allFiles.length > 0 && (
          <div style={{ marginTop: '1rem', padding: '0.5rem', background: '#e5e7eb', borderRadius: '0.375rem' }}>
            <strong>Files in uploads directory:</strong>
            <div style={{ marginTop: '0.25rem', fontSize: '0.75rem' }}>
              {debugInfo.allFiles.slice(0, 10).join(', ')}
              {debugInfo.allFiles.length > 10 && ` ... and ${debugInfo.allFiles.length - 10} more`}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ItemView;