import React, { useState, useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import mapImg1 from '../assets/1638343420ceb-sri-lanka-distribution-divisions-map-english.webp';

// Modern color palette
const COLORS = {
  primary: '#6366F1',
  primaryLight: '#818CF8',
  secondary: '#10B981',
  accent: '#F59E0B',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#1E293B',
  textLight: '#64748B',
  error: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
};

const SriLankaMap = () => {
  const [selectedProvince, setSelectedProvince] = useState(null);
  const [hoveredProvince, setHoveredProvince] = useState(null);
  const [dispatchData, setDispatchData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeFilter, setTimeFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('map'); // 'map' or 'list'
  const [animationEnabled, setAnimationEnabled] = useState(true);
  const mapRef = useRef(null);

  // Enhanced province data with modern colors
  const provinces = [
    {
      id: 'western',
      name: 'Western Province',
      color: '#6366F1',
      gradient: ['#6366F1', '#818CF8'],
      capital: 'Colombo',
      center: { lat: 6.9271, lng: 79.8612 },
      division: 'DD III',
      area: 3709,
      population: 5910000,
      growth: 2.1,
    },
    {
      id: 'central',
      name: 'Central Province',
      color: '#10B981',
      gradient: ['#10B981', '#34D399'],
      capital: 'Kandy',
      center: { lat: 7.2906, lng: 80.6337 },
      division: 'DD II',
      area: 5674,
      population: 2600000,
      growth: 1.2,
    },
    {
      id: 'southern',
      name: 'Southern Province',
      color: '#F59E0B',
      gradient: ['#F59E0B', '#FBBF24'],
      capital: 'Galle',
      center: { lat: 6.0535, lng: 80.2210 },
      division: 'DD IV',
      area: 5544,
      population: 2470000,
      growth: 1.5,
    },
    {
      id: 'northern',
      name: 'Northern Province',
      color: '#8B5CF6',
      gradient: ['#8B5CF6', '#A78BFA'],
      capital: 'Jaffna',
      center: { lat: 9.6615, lng: 80.0255 },
      division: 'DD I',
      area: 8884,
      population: 1060000,
      growth: 1.8,
    },
    {
      id: 'eastern',
      name: 'Eastern Province',
      color: '#EC4899',
      gradient: ['#EC4899', '#F472B6'],
      capital: 'Trincomalee',
      center: { lat: 8.5874, lng: 81.2152 },
      division: 'DD II',
      area: 9996,
      population: 1550000,
      growth: 1.3,
    },
    {
      id: 'northWestern',
      name: 'North Western Province',
      color: '#06B6D4',
      gradient: ['#06B6D4', '#22D3EE'],
      capital: 'Kurunegala',
      center: { lat: 7.4863, lng: 80.3659 },
      division: 'DD I',
      area: 7888,
      population: 2380000,
      growth: 1.6,
    },
    {
      id: 'northCentral',
      name: 'North Central Province',
      color: '#84CC16',
      gradient: ['#84CC16', '#A3E635'],
      capital: 'Anuradhapura',
      center: { lat: 8.3114, lng: 80.4037 },
      division: 'DD I',
      area: 10714,
      population: 1260000,
      growth: 1.1,
    },
    {
      id: 'uva',
      name: 'Uva Province',
      color: '#F97316',
      gradient: ['#F97316', '#FB923C'],
      capital: 'Badulla',
      center: { lat: 6.9934, lng: 81.0550 },
      division: 'DD II',
      area: 8500,
      population: 1260000,
      growth: 0.9,
    },
    {
      id: 'sabaragamuwa',
      name: 'Sabaragamuwa Province',
      color: '#14B8A6',
      gradient: ['#14B8A6', '#2DD4BF'],
      capital: 'Ratnapura',
      center: { lat: 6.6828, lng: 80.3993 },
      division: 'DD III',
      area: 4900,
      population: 1920000,
      growth: 1.4,
    },
  ];

  const divisionFullNames = {
    'DD I': 'Distribution Division I',
    'DD II': 'Distribution Division II',
    'DD III': 'Distribution Division III',
    'DD IV': 'Distribution Division IV',
    'LECO': 'LECO',
  };

  // Filter provinces based on search
  const filteredProvinces = provinces.filter(province =>
    province.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    province.capital.toLowerCase().includes(searchTerm.toLowerCase()) ||
    province.division.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const fetchDispatchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const allDivisions = ['DD I', 'DD II', 'DD III', 'DD IV'];
      const dispatchSummaries = {};

      for (const division of allDivisions) {
        let url = `http://localhost:3000/api/distribution/summary?division=${division}`;
        if (timeFilter !== 'all') {
          const endDate = new Date().toISOString().split('T')[0];
          let startDate;
          if (timeFilter === 'week') {
            startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
          } else if (timeFilter === 'month') {
            startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
          }
          url += `&startDate=${startDate}&endDate=${endDate}`;
        }

        const response = await fetch(url, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        });

        if (response.ok) {
          const data = await response.json();
          dispatchSummaries[division] = {
            ...data.summary,
            records: data.records || [],
          };
        } else {
          console.warn(`No data for division ${division}`);
          dispatchSummaries[division] = {
            totalOrdered: 0,
            totalDispatched: 0,
            totalBalance: 0,
            records: [],
          };
        }
      }

      setDispatchData(dispatchSummaries);
    } catch (error) {
      console.error('Error fetching dispatch data:', error);
      setError('Failed to load dispatch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDispatchData();
  }, [timeFilter]);

  useEffect(() => {
    if (loading) return;

    const map = L.map('map', {
      center: [7.8731, 80.7718],
      zoom: 7,
      crs: L.CRS.Simple,
      minZoom: -1,
      maxZoom: 2,
      zoomControl: false,
    });
    mapRef.current = map;

    // Add zoom control with custom position
    L.control.zoom({
      position: 'topright'
    }).addTo(map);

    const southWest = map.unproject([0, 1200], map.getMaxZoom());
    const northEast = map.unproject([1200, 0], map.getMaxZoom());
    const bounds = new L.LatLngBounds(southWest, northEast);

    L.imageOverlay(mapImg1, bounds).addTo(map);
    map.setMaxBounds(bounds);
    map.fitBounds(bounds);

    // Add province markers with enhanced styling
    provinces.forEach((province) => {
      const divisionSummary = dispatchData[province.division] || {
        totalOrdered: 0,
        totalDispatched: 0,
        totalBalance: 0,
        records: [],
      };

      const dispatchVolume = parseInt(divisionSummary.totalDispatched) || 0;
      const markerSize = Math.max(30, Math.min(60, dispatchVolume / 500 + 30));

      const marker = L.marker([province.center.lat, province.center.lng], {
        icon: L.divIcon({
          className: 'custom-marker',
          html: `
            <div class="pulse-marker" style="
              background: radial-gradient(circle, ${province.gradient[0]}, ${province.gradient[1]});
              width: ${markerSize}px;
              height: ${markerSize}px;
              border-radius: 50%;
              border: 3px solid #ffffff;
              box-shadow: 0 6px 20px rgba(0,0,0,0.3);
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-weight: bold;
              font-size: ${markerSize / 3}px;
              cursor: pointer;
              transition: all 0.3s ease;
              position: relative;
              overflow: hidden;
            ">
              ${dispatchVolume > 0 ? Math.round(dispatchVolume / 1000) : ''}
              ${animationEnabled ? '<div class="pulse-ring"></div>' : ''}
            </div>
          `,
          iconSize: [markerSize, markerSize],
          iconAnchor: [markerSize / 2, markerSize / 2],
        }),
      }).addTo(map);

      marker.on('click', () => {
        setSelectedProvince(province);
        // Add bounce animation
        marker.getElement().style.transform = 'scale(1.2)';
        setTimeout(() => {
          if (marker.getElement()) {
            marker.getElement().style.transform = 'scale(1)';
          }
        }, 300);
      });

      marker.on('mouseover', (e) => {
        setHoveredProvince(province);
        marker.getElement().style.transform = 'scale(1.1)';
        
        const tooltip = L.tooltip(e.latlng, {
          direction: 'top',
          offset: [0, -20],
          className: 'modern-tooltip',
          opacity: 1,
          permanent: false,
        }).setContent(`
          <div style="
            background: linear-gradient(135deg, ${province.gradient[0]}, ${province.gradient[1]});
            color: white;
            padding: 12px 16px;
            border-radius: 12px;
            min-width: 200px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            font-family: 'Inter', sans-serif;
            font-size: 12px;
            border: 1px solid rgba(255,255,255,0.2);
          ">
            <div style="font-weight: 600; font-size: 14px; margin-bottom: 8px;">
              ${province.name}
            </div>
            <div style="display: grid; gap: 4px; font-size: 11px;">
              <div style="display: flex; justify-content: space-between;">
                <span>Division:</span>
                <span style="font-weight: 500;">${divisionFullNames[province.division]}</span>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span>Dispatched:</span>
                <span style="font-weight: 500;">${divisionSummary.totalDispatched.toLocaleString()}</span>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span>Progress:</span>
                <span style="font-weight: 500;">
                  ${divisionSummary.totalOrdered > 0
                    ? Math.round((divisionSummary.totalDispatched / divisionSummary.totalOrdered) * 100)
                    : 0}%
                </span>
              </div>
            </div>
          </div>
        `).addTo(map);
      });

      marker.on('mouseout', () => {
        setHoveredProvince(null);
        marker.getElement().style.transform = 'scale(1)';
        map.closeTooltip();
      });

      marker.bindPopup(
        `
        <div style="
          background: white;
          padding: 0;
          border-radius: 16px;
          font-family: 'Inter', sans-serif;
          min-width: 280px;
          box-shadow: 0 20px 40px rgba(0,0,0,0.15);
          overflow: hidden;
          border: 1px solid #E2E8F0;
        ">
          <div style="
            background: linear-gradient(135deg, ${province.gradient[0]}, ${province.gradient[1]});
            color: white;
            padding: 20px;
            text-align: center;
          ">
            <h3 style="margin: 0 0 8px 0; font-size: 18px; font-weight: 600;">
              ${province.name}
            </h3>
            <p style="margin: 0; opacity: 0.9; font-size: 13px;">
              ${province.capital} • ${divisionFullNames[province.division]}
            </p>
          </div>
          
          <div style="padding: 20px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
              <div style="text-align: center;">
                <div style="font-size: 11px; color: #64748B; margin-bottom: 4px;">Area</div>
                <div style="font-size: 14px; font-weight: 600; color: #1E293B;">
                  ${province.area.toLocaleString()} km²
                </div>
              </div>
              <div style="text-align: center;">
                <div style="font-size: 11px; color: #64748B; margin-bottom: 4px;">Population</div>
                <div style="font-size: 14px; font-weight: 600; color: #1E293B;">
                  ${province.population.toLocaleString()}
                </div>
              </div>
            </div>
            
            <div style="background: #F8FAFC; padding: 16px; border-radius: 12px;">
              <h4 style="margin: 0 0 12px 0; font-size: 14px; color: #1E293B; font-weight: 600;">
                Dispatch Summary
              </h4>
              <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
                <div style="text-align: center;">
                  <div style="font-size: 10px; color: #64748B; margin-bottom: 4px;">Ordered</div>
                  <div style="font-size: 16px; font-weight: 700; color: #10B981;">
                    ${divisionSummary.totalOrdered.toLocaleString()}
                  </div>
                </div>
                <div style="text-align: center;">
                  <div style="font-size: 10px; color: #64748B; margin-bottom: 4px;">Dispatched</div>
                  <div style="font-size: 16px; font-weight: 700; color: #6366F1;">
                    ${divisionSummary.totalDispatched.toLocaleString()}
                  </div>
                </div>
                <div style="text-align: center;">
                  <div style="font-size: 10px; color: #64748B; margin-bottom: 4px;">Balance</div>
                  <div style="font-size: 16px; font-weight: 700; color: #F59E0B;">
                    ${divisionSummary.totalBalance.toLocaleString()}
                  </div>
                </div>
                <div style="text-align: center;">
                  <div style="font-size: 10px; color: #64748B; margin-bottom: 4px;">Progress</div>
                  <div style="font-size: 16px; font-weight: 700; color: #8B5CF6;">
                    ${divisionSummary.totalOrdered > 0
                      ? Math.round((divisionSummary.totalDispatched / divisionSummary.totalOrdered) * 100)
                      : 0}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `,
        {
          offset: [0, -15],
          autoClose: true,
          closeOnClick: true,
          className: 'modern-popup',
        }
      );
    });

    return () => {
      map.remove();
    };
  }, [dispatchData, loading, animationEnabled]);

  const handleProvinceClick = (province) => {
    setSelectedProvince(province);
    if (mapRef.current) {
      mapRef.current.setView([province.center.lat, province.center.lng], 8);
    }
  };

  const getProvinceSummary = (province) => {
    const summary = dispatchData[province.division] || {
      totalOrdered: 0,
      totalDispatched: 0,
      totalBalance: 0,
      records: [],
    };

    const dispatchPercentage = summary.totalOrdered > 0
      ? Math.round((summary.totalDispatched / summary.totalOrdered) * 100)
      : 0;

    return {
      ...summary,
      dispatchPercentage,
      divisionName: divisionFullNames[province.division] || province.division,
    };
  };

  const getTotalStats = () => {
    const totals = Object.values(dispatchData).reduce((acc, data) => ({
      ordered: acc.ordered + data.totalOrdered,
      dispatched: acc.dispatched + data.totalDispatched,
      balance: acc.balance + data.totalBalance,
    }), { ordered: 0, dispatched: 0, balance: 0 });

    const percentage = totals.ordered > 0 ? Math.round((totals.dispatched / totals.ordered) * 100) : 0;
    
    return { ...totals, percentage };
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loadingContent}>
          <div style={styles.loadingAnimation}>
            <div style={styles.spinner}></div>
            <div style={styles.pulse}></div>
          </div>
          <h2 style={styles.loadingTitle}>Loading Distribution Data</h2>
          <p style={styles.loadingSubtitle}>Fetching real-time dispatch information...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.errorContent}>
          <div style={styles.errorIcon}>⚠️</div>
          <h2 style={styles.errorTitle}>Connection Error</h2>
          <p style={styles.errorMessage}>{error}</p>
          <button onClick={fetchDispatchData} style={styles.retryButton}>
            <span>Retry Connection</span>
          </button>
        </div>
      </div>
    );
  }

  const totalStats = getTotalStats();

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.headerText}>
            <h1 style={styles.title}>Sri Lanka Distribution Intelligence</h1>
            <p style={styles.subtitle}>Real-time dispatch monitoring and analytics</p>
          </div>
          <div style={styles.headerStats}>
            <div style={styles.statItem}>
              <div style={styles.statValue}>{totalStats.dispatched.toLocaleString()}</div>
              <div style={styles.statLabel}>Total Dispatched</div>
            </div>
            <div style={styles.statItem}>
              <div style={styles.statValue}>{totalStats.percentage}%</div>
              <div style={styles.statLabel}>Completion Rate</div>
            </div>
          </div>
        </div>
      </header>

      {/* Controls */}
      <div style={styles.controls}>
        <div style={styles.searchBox}>
          <input
            type="text"
            placeholder="Search provinces..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>
        
        <div style={styles.controlGroup}>
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="all">All Time</option>
            <option value="week">Last Week</option>
            <option value="month">Last Month</option>
          </select>

          <div style={styles.viewToggle}>
            <button
              onClick={() => setViewMode('map')}
              style={{
                ...styles.toggleButton,
                ...(viewMode === 'map' ? styles.toggleButtonActive : {})
              }}
            >
              🗺️ Map
            </button>
            <button
              onClick={() => setViewMode('list')}
              style={{
                ...styles.toggleButton,
                ...(viewMode === 'list' ? styles.toggleButtonActive : {})
              }}
            >
              📋 List
            </button>
          </div>

          <button
            onClick={() => setAnimationEnabled(!animationEnabled)}
            style={styles.animationButton}
          >
            {animationEnabled ? '⏸️ Pause Animations' : '▶️ Enable Animations'}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        {viewMode === 'map' && (
          <div style={styles.mapSection}>
            <div style={styles.mapWrapper}>
              <div id="map" style={styles.map}></div>
              
              {/* Map Overlay Controls */}
              <div style={styles.mapOverlay}>
                <div style={styles.legend}>
                  <h4 style={styles.legendTitle}>Dispatch Volume</h4>
                  <div style={styles.legendItems}>
                    <div style={styles.legendItem}>
                      <div style={{...styles.legendMarker, background: COLORS.primary, width: '20px', height: '20px'}}></div>
                      <span>Low</span>
                    </div>
                    <div style={styles.legendItem}>
                      <div style={{...styles.legendMarker, background: COLORS.primary, width: '40px', height: '40px'}}></div>
                      <span>Medium</span>
                    </div>
                    <div style={styles.legendItem}>
                      <div style={{...styles.legendMarker, background: COLORS.primary, width: '60px', height: '60px'}}></div>
                      <span>High</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Selected Province Panel */}
            {selectedProvince && (
              <div style={styles.selectedPanel}>
                <div style={styles.panelHeader}>
                  <h3 style={styles.panelTitle}>{selectedProvince.name}</h3>
                  <button
                    onClick={() => setSelectedProvince(null)}
                    style={styles.closeButton}
                  >
                    ×
                  </button>
                </div>
                <div style={styles.panelContent}>
                  <div style={styles.provinceStats}>
                    <div style={styles.statCard}>
                      <div style={styles.statIcon}>🏛️</div>
                      <div>
                        <div style={styles.statNumber}>{selectedProvince.capital}</div>
                        <div style={styles.statDesc}>Capital City</div>
                      </div>
                    </div>
                    <div style={styles.statCard}>
                      <div style={styles.statIcon}>📊</div>
                      <div>
                        <div style={styles.statNumber}>{selectedProvince.area.toLocaleString()} km²</div>
                        <div style={styles.statDesc}>Total Area</div>
                      </div>
                    </div>
                    <div style={styles.statCard}>
                      <div style={styles.statIcon}>👥</div>
                      <div>
                        <div style={styles.statNumber}>{selectedProvince.population.toLocaleString()}</div>
                        <div style={styles.statDesc}>Population</div>
                      </div>
                    </div>
                    <div style={styles.statCard}>
                      <div style={styles.statIcon}>📈</div>
                      <div>
                        <div style={styles.statNumber}>+{selectedProvince.growth}%</div>
                        <div style={styles.statDesc}>Growth Rate</div>
                      </div>
                    </div>
                  </div>

                  <div style={styles.dispatchStats}>
                    <h4 style={styles.sectionTitle}>Dispatch Performance</h4>
                    <div style={styles.progressSection}>
                      <div style={styles.progressHeader}>
                        <span>Completion Progress</span>
                        <span>{getProvinceSummary(selectedProvince).dispatchPercentage}%</span>
                      </div>
                      <div style={styles.progressBar}>
                        <div
                          style={{
                            ...styles.progressFill,
                            width: `${getProvinceSummary(selectedProvince).dispatchPercentage}%`,
                            background: `linear-gradient(90deg, ${selectedProvince.gradient[0]}, ${selectedProvince.gradient[1]})`,
                          }}
                        />
                      </div>
                    </div>
                    <div style={styles.metricsGrid}>
                      <div style={styles.metric}>
                        <div style={styles.metricValue}>
                          {getProvinceSummary(selectedProvince).totalOrdered.toLocaleString()}
                        </div>
                        <div style={styles.metricLabel}>Total Ordered</div>
                      </div>
                      <div style={styles.metric}>
                        <div style={styles.metricValue}>
                          {getProvinceSummary(selectedProvince).totalDispatched.toLocaleString()}
                        </div>
                        <div style={styles.metricLabel}>Dispatched</div>
                      </div>
                      <div style={styles.metric}>
                        <div style={styles.metricValue}>
                          {getProvinceSummary(selectedProvince).totalBalance.toLocaleString()}
                        </div>
                        <div style={styles.metricLabel}>Balance</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {viewMode === 'list' && (
          <div style={styles.listSection}>
            <div style={styles.listHeader}>
              <h3 style={styles.listTitle}>Province Overview</h3>
              <div style={styles.listStats}>
                Showing {filteredProvinces.length} of {provinces.length} provinces
              </div>
            </div>
            <div style={styles.provinceGrid}>
              {filteredProvinces.map((province) => (
                <div
                  key={province.id}
                  style={styles.provinceCard}
                  onClick={() => handleProvinceClick(province)}
                >
                  <div style={{
                    ...styles.cardHeader,
                    background: `linear-gradient(135deg, ${province.gradient[0]}, ${province.gradient[1]})`
                  }}>
                    <h4 style={styles.cardTitle}>{province.name}</h4>
                    <div style={styles.cardBadge}>{province.division}</div>
                  </div>
                  <div style={styles.cardContent}>
                    <div style={styles.cardStats}>
                      <div style={styles.cardStat}>
                        <span style={styles.statLabel}>Capital</span>
                        <span style={styles.statValue}>{province.capital}</span>
                      </div>
                      <div style={styles.cardStat}>
                        <span style={styles.statLabel}>Population</span>
                        <span style={styles.statValue}>{province.population.toLocaleString()}</span>
                      </div>
                      <div style={styles.cardStat}>
                        <span style={styles.statLabel}>Area</span>
                        <span style={styles.statValue}>{province.area.toLocaleString()} km²</span>
                      </div>
                    </div>
                    <div style={styles.dispatchInfo}>
                      <div style={styles.dispatchProgress}>
                        <div style={styles.progressText}>
                          Dispatch: {getProvinceSummary(province).totalDispatched.toLocaleString()}
                        </div>
                        <div style={styles.progressBar}>
                          <div
                            style={{
                              ...styles.progressFill,
                              width: `${getProvinceSummary(province).dispatchPercentage}%`,
                              background: province.color,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sidebar */}
        <aside style={styles.sidebar}>
          <div style={styles.sidebarSection}>
            <h4 style={styles.sidebarTitle}>📈 Quick Stats</h4>
            <div style={styles.quickStats}>
              <div style={styles.quickStat}>
                <div style={styles.quickStatValue}>{totalStats.ordered.toLocaleString()}</div>
                <div style={styles.quickStatLabel}>Total Ordered</div>
              </div>
              <div style={styles.quickStat}>
                <div style={styles.quickStatValue}>{totalStats.dispatched.toLocaleString()}</div>
                <div style={styles.quickStatLabel}>Total Dispatched</div>
              </div>
              <div style={styles.quickStat}>
                <div style={styles.quickStatValue}>{totalStats.balance.toLocaleString()}</div>
                <div style={styles.quickStatLabel}>Remaining Balance</div>
              </div>
            </div>
          </div>

          <div style={styles.sidebarSection}>
            <h4 style={styles.sidebarTitle}>🏆 Top Performers</h4>
            <div style={styles.topList}>
              {provinces
                .sort((a, b) => getProvinceSummary(b).totalDispatched - getProvinceSummary(a).totalDispatched)
                .slice(0, 3)
                .map((province, index) => (
                  <div key={province.id} style={styles.topItem}>
                    <div style={styles.rank}>#{index + 1}</div>
                    <div style={styles.topInfo}>
                      <div style={styles.topName}>{province.name}</div>
                      <div style={styles.topValue}>
                        {getProvinceSummary(province).totalDispatched.toLocaleString()}
                      </div>
                    </div>
                    <div style={{
                      ...styles.topBadge,
                      background: province.color
                    }}></div>
                  </div>
                ))}
            </div>
          </div>
        </aside>
      </div>

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes pulse {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.7; }
          100% { transform: scale(1); opacity: 1; }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        .pulse-marker {
          animation: pulse 2s infinite;
        }
        
        .pulse-ring {
          position: absolute;
          top: -10px;
          left: -10px;
          right: -10px;
          bottom: -10px;
          border: 3px solid currentColor;
          border-radius: 50%;
          animation: pulse 2s infinite;
          opacity: 0.4;
        }
        
        .modern-tooltip {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }
        
        .modern-popup .leaflet-popup-content-wrapper {
          background: transparent;
          border: none;
          box-shadow: none;
        }
      `}</style>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  header: {
    background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
    color: 'white',
    padding: '32px 40px',
    boxShadow: '0 4px 20px rgba(99, 102, 241, 0.3)',
  },
  headerContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    margin: '0 0 8px 0',
    background: 'linear-gradient(135deg, #FFFFFF, #E0E7FF)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    fontSize: '16px',
    opacity: '0.9',
    margin: 0,
    fontWeight: '400',
  },
  headerStats: {
    display: 'flex',
    gap: '32px',
  },
  statItem: {
    textAlign: 'center',
  },
  statValue: {
    fontSize: '28px',
    fontWeight: '700',
    marginBottom: '4px',
  },
  statLabel: {
    fontSize: '14px',
    opacity: '0.8',
  },
  controls: {
    padding: '24px 40px',
    background: 'white',
    borderBottom: '1px solid #E2E8F0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '20px',
  },
  searchBox: {
    flex: 1,
    maxWidth: '400px',
  },
  searchInput: {
    width: '100%',
    padding: '12px 16px',
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    fontSize: '14px',
    background: '#F8FAFC',
    transition: 'all 0.2s ease',
  },
  searchInputFocus: {
    borderColor: '#6366F1',
    boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)',
    background: 'white',
  },
  controlGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  filterSelect: {
    padding: '12px 16px',
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    fontSize: '14px',
    background: 'white',
    cursor: 'pointer',
    minWidth: '140px',
  },
  viewToggle: {
    display: 'flex',
    background: '#F1F5F9',
    borderRadius: '12px',
    padding: '4px',
  },
  toggleButton: {
    padding: '8px 16px',
    border: 'none',
    background: 'transparent',
    borderRadius: '8px',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  toggleButtonActive: {
    background: 'white',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    fontWeight: '600',
  },
  animationButton: {
    padding: '12px 16px',
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    fontSize: '14px',
    background: 'white',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  mainContent: {
    display: 'flex',
    gap: '24px',
    padding: '24px 40px',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  mapSection: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  mapWrapper: {
    position: 'relative',
    background: 'white',
    borderRadius: '20px',
    boxShadow: '0 8px 40px rgba(0,0,0,0.1)',
    padding: '20px',
    height: '600px',
    overflow: 'hidden',
  },
  map: {
    width: '100%',
    height: '100%',
    borderRadius: '12px',
  },
  mapOverlay: {
    position: 'absolute',
    top: '32px',
    right: '32px',
    zIndex: 1000,
  },
  legend: {
    background: 'white',
    padding: '16px',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
    minWidth: '140px',
  },
  legendTitle: {
    margin: '0 0 12px 0',
    fontSize: '14px',
    fontWeight: '600',
    color: '#1E293B',
  },
  legendItems: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: '#64748B',
  },
  legendMarker: {
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 'bold',
    transition: 'all 0.3s ease',
  },
  selectedPanel: {
    background: 'white',
    borderRadius: '20px',
    boxShadow: '0 8px 40px rgba(0,0,0,0.1)',
    padding: '0',
    overflow: 'hidden',
  },
  panelHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '24px',
    borderBottom: '1px solid #E2E8F0',
  },
  panelTitle: {
    margin: 0,
    fontSize: '24px',
    fontWeight: '700',
    color: '#1E293B',
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    color: '#64748B',
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
  },
  closeButtonHover: {
    background: '#F1F5F9',
    color: '#1E293B',
  },
  panelContent: {
    padding: '24px',
  },
  provinceStats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  },
  statCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    background: '#F8FAFC',
    borderRadius: '12px',
  },
  statIcon: {
    fontSize: '24px',
  },
  statNumber: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: '4px',
  },
  statDesc: {
    fontSize: '12px',
    color: '#64748B',
  },
  dispatchStats: {
    background: '#F8FAFC',
    padding: '20px',
    borderRadius: '12px',
  },
  sectionTitle: {
    margin: '0 0 16px 0',
    fontSize: '18px',
    fontWeight: '600',
    color: '#1E293B',
  },
  progressSection: {
    marginBottom: '20px',
  },
  progressHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
    fontSize: '14px',
    color: '#64748B',
  },
  progressBar: {
    height: '8px',
    background: '#E2E8F0',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: '4px',
    transition: 'width 0.5s ease',
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '16px',
  },
  metric: {
    textAlign: 'center',
    padding: '16px',
    background: 'white',
    borderRadius: '8px',
  },
  metricValue: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: '4px',
  },
  metricLabel: {
    fontSize: '12px',
    color: '#64748B',
  },
  listSection: {
    flex: 1,
  },
  listHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  listTitle: {
    margin: 0,
    fontSize: '24px',
    fontWeight: '700',
    color: '#1E293B',
  },
  listStats: {
    fontSize: '14px',
    color: '#64748B',
  },
  provinceGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
  },
  provinceCard: {
    background: 'white',
    borderRadius: '16px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
  provinceCardHover: {
    transform: 'translateY(-4px)',
    boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
  },
  cardHeader: {
    padding: '20px',
    color: 'white',
    position: 'relative',
  },
  cardTitle: {
    margin: '0 0 8px 0',
    fontSize: '18px',
    fontWeight: '600',
  },
  cardBadge: {
    background: 'rgba(255,255,255,0.2)',
    padding: '4px 8px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
  },
  cardContent: {
    padding: '20px',
  },
  cardStats: {
    display: 'grid',
    gap: '12px',
    marginBottom: '16px',
  },
  cardStat: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: '12px',
    color: '#64748B',
  },
  statValue: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1E293B',
  },
  dispatchInfo: {
    borderTop: '1px solid #E2E8F0',
    paddingTop: '16px',
  },
  dispatchProgress: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  progressText: {
    fontSize: '12px',
    color: '#64748B',
  },
  sidebar: {
    width: '320px',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  sidebarSection: {
    background: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  },
  sidebarTitle: {
    margin: '0 0 16px 0',
    fontSize: '18px',
    fontWeight: '600',
    color: '#1E293B',
  },
  quickStats: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  quickStat: {
    textAlign: 'center',
    padding: '16px',
    background: '#F8FAFC',
    borderRadius: '12px',
  },
  quickStatValue: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#6366F1',
    marginBottom: '4px',
  },
  quickStatLabel: {
    fontSize: '12px',
    color: '#64748B',
  },
  topList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  topItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    background: '#F8FAFC',
    borderRadius: '8px',
    position: 'relative',
  },
  rank: {
    background: '#6366F1',
    color: 'white',
    width: '24px',
    height: '24px',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: '600',
  },
  topInfo: {
    flex: 1,
  },
  topName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: '2px',
  },
  topValue: {
    fontSize: '12px',
    color: '#64748B',
  },
  topBadge: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)',
  },
  loadingContent: {
    textAlign: 'center',
    padding: '60px',
    background: 'white',
    borderRadius: '20px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
  },
  loadingAnimation: {
    position: 'relative',
    marginBottom: '24px',
  },
  spinner: {
    width: '60px',
    height: '60px',
    border: '4px solid #F1F5F9',
    borderTop: '4px solid #6366F1',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    margin: '0 auto',
  },
  pulse: {
    position: 'absolute',
    top: '-10px',
    left: '-10px',
    right: '-10px',
    bottom: '-10px',
    border: '2px solid #6366F1',
    borderRadius: '50%',
    animation: 'pulse 2s infinite',
    opacity: '0.4',
  },
  loadingTitle: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: '8px',
  },
  loadingSubtitle: {
    fontSize: '16px',
    color: '#64748B',
    margin: 0,
  },
  errorContent: {
    textAlign: 'center',
    padding: '60px',
    background: 'white',
    borderRadius: '20px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
    maxWidth: '400px',
  },
  errorIcon: {
    fontSize: '48px',
    marginBottom: '16px',
  },
  errorTitle: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: '8px',
  },
  errorMessage: {
    fontSize: '16px',
    color: '#64748B',
    marginBottom: '24px',
  },
  retryButton: {
    background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  retryButtonHover: {
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 20px rgba(99, 102, 241, 0.3)',
  },
};

export default SriLankaMap;