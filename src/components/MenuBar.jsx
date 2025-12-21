import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FiHome,
  FiPackage,
  FiShoppingCart,
  FiUsers,
  FiBarChart2,
  FiFileText,
  FiHelpCircle,
  FiCalendar,
  FiTrendingUp,
  FiAlertCircle,
  FiShield,
  FiGrid
} from 'react-icons/fi';
import { HiOutlineArchive, HiOutlineOfficeBuilding } from 'react-icons/hi';
import '../scss/menu.scss';

const Menubar = () => {
  const location = useLocation();

  const menuItems = [
    {
      title: "MAIN",
      items: [
        { icon: <FiHome />, text: "Dashboard", link: "/dashboard", active: location.pathname === '/dashboard' },
        { icon: <FiGrid />, text: "Inventory Dashboard", link: "/inventory-dashboard", active: location.pathname === '/inventory-dashboard' },
        { icon: <HiOutlineOfficeBuilding />, text: "Branches", link: "/branches", active: location.pathname.startsWith('/branches') && !location.pathname.includes('categories') },
        { icon: <FiPackage />, text: "Inventory", badge: "24", link: "#" },
        { icon: <HiOutlineArchive />, text: "Categories", link: "#" },
        { icon: <FiShoppingCart />, text: "Orders", badge: "12", link: "#" },
        { icon: <FiUsers />, text: "Suppliers", link: "#" },
      ]
    },
    {
      title: "ANALYTICS",
      items: [
        { icon: <FiBarChart2 />, text: "Reports", link: "#" },
        { icon: <FiTrendingUp />, text: "Analytics", link: "#" },
        { icon: <FiCalendar />, text: "Forecast", link: "#" },
      ]
    },
    {
      title: "MANAGEMENT",
      items: [
        { icon: <FiFileText />, text: "Documents", link: "#" },
        { icon: <FiAlertCircle />, text: "Alerts", badge: "3", link: "#" },
        { icon: <FiShield />, text: "Security", link: "#" },
        { icon: <FiHelpCircle />, text: "Support", link: "#" },
      ]
    }
  ];

  return (
    <aside className="menubar">
      {menuItems.map((section, index) => (
        <div key={index} className="menu-section">
          <div className="section-title">{section.title}</div>
          <div className="menu-items">
            {section.items.map((item, itemIndex) => (
              <Link
                key={itemIndex}
                to={item.link}
                className={`menu-item ${item.active ? 'active' : ''}`}
                onClick={(e) => {
                  if (item.link === "#") {
                    e.preventDefault();
                  }
                }}
              >
                <span className="menu-icon">{item.icon}</span>
                <span className="menu-text">{item.text}</span>
                {item.badge && <span className="badge">{item.badge}</span>}
              </Link>
            ))}
          </div>
        </div>
      ))}

      <div className="menu-footer">
        <div className="storage-info">
          <div className="storage-header">
            <span className="label">Storage</span>
            <span className="percentage">65%</span>
          </div>
          <div className="storage-bar">
            <div className="storage-progress"></div>
          </div>
          <div className="storage-text">42.5 GB of 65 GB used</div>
        </div>
      </div>
    </aside>
  );
};

export default Menubar;