import React, { useState } from "react";
import { FaHome, FaBook, FaClipboardList, FaUser, FaRobot, FaSignOutAlt } from "react-icons/fa";
import iitm_logo from '../static/iitm_logo-removebg-preview.png';
import { useNavigate } from "react-router-dom";

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    backgroundColor: 'white',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    position: 'fixed', 
    top: 0, 
    left: 0, 
    width: '100%', 
    zIndex: 1000, 
    boxSizing: 'border-box', 
  },
  brandSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  logo: {
    height: '50px',
    width: '90px',
  },
  headerText: {
    display: 'flex',
    flexDirection: 'column',
  },
  navIcons: {
    display: 'flex',
    gap: '1.5rem', 
    alignItems: 'center',
    justifyContent: 'flex-end', 
  },
  navItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    cursor: 'pointer',
    overflow: 'hidden',
    transition: 'transform 0.3s ease, color 0.3s ease', 
  },
};

const Header = () => {
  const navigate = useNavigate();
  const [hoverIndex, setHoverIndex] = useState(null); // To track which icon is hovered
  
  // Handle logout function
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    navigate('/', { replace: true });
  };
  
  const items = [
    { icon: FaHome, label: "Home", route: "/home" },
    { icon: FaBook, label: "My Course", route: "/my_courses" },
    { icon: FaClipboardList, label: "Assignment", route: "/CourseOverview" },
    { icon: FaUser, label: "Profile", route: "/profile" },
    { icon: FaSignOutAlt, label: "Log Out", action: handleLogout },
  ];

  const handleOnNavClick = (item) => () => {
    if (item.action) {
      item.action();
    } else if (item.route) {
      navigate(item.route);
    }
  };

  return (
    <header style={styles.header}>
      <div style={styles.brandSection}>
        <img 
          src={iitm_logo} 
          alt="IIT Madras Logo" 
          style={styles.logo} 
        />
        <div style={styles.headerText}>
          <h1 style={{ margin: 0, fontSize: '1.5rem', color: '#1a365d' }}>IIT Madras</h1>
          <p style={{ margin: 0, fontSize: '0.875rem', color: '#4a5568' }}>
            Degree in Data Science and Applications
          </p>
        </div>
      </div>

      {/* Navigation Icons */}
      <div style={styles.navIcons}>
        {items.map((item, index) => (
          <div
            key={index}
            style={{
              ...styles.navItem,
              transform: hoverIndex === index ? 'scale(1.2)' : 'scale(1)',
              color: hoverIndex === index ? '#990000' : '#990000', 
            }}
            onMouseEnter={() => setHoverIndex(index)} 
            onMouseLeave={() => setHoverIndex(null)}  
            onClick={handleOnNavClick(item)}
          >
            <item.icon
              style={{
                fontSize: '1.5rem',
                color:  (hoverIndex === index ? '#ff4500' : '#718096'), 
              }}
            />
            <span style={{ 
              fontSize: '0.75rem', 
              fontWeight: '500',
              color:  (hoverIndex === index ? '#ff4500' : '#990000'), 
            }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </header>
  );
};

export default Header;