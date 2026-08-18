import React from "react";
import styles from "./CourseContent.module.css";

const NavItem = ({ icon, text }) => {
  return (
    <div className={styles.navItem}>
      <img src={icon} alt={text} className={styles.navItemIcon} />
      <span className={styles.navItemText}>{text}</span>
    </div>
  );
};

export default NavItem;