import React from "react";
import styles from "./Sidebar.module.css";

const Sidebar = ({ onCourseSelect }) => {
  const courses = [
    { title: "Software Engineering", backendKey: "software-engineering" },
    { title: "Software Testing", backendKey: "software-testing" },
  ];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.courseList}>
        {courses.map((course, index) => (
          <div
            key={index}
            className={styles.courseButton}
            onClick={() => onCourseSelect(course.backendKey)} 
          >
            <span>{course.title}</span>
            <button className={styles.goToCourseButton}>Go To Course Page</button>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
