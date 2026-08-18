import React from "react";
import styles from "./CourseManagement.module.css";

const CourseHeader = ({ logo, title, subtitle }) => (
  <div className={styles.courseHeader}>
    <img src={logo} alt="Course Logo" className={styles.courseLogo} />
    <div className={styles.courseInfo}>
      <h1 className={styles.courseTitle}>{title}</h1>
      <p className={styles.courseSubtitle}>{subtitle}</p>
    </div>
  </div>
);

export default CourseHeader;