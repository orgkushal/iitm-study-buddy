import React, { useState, useEffect } from "react";
import styles from "./Sidebar.module.css";

const Sidebar = ({ onCourseSelect }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch("http://127.0.0.1:5000/api/courses");
        if (!response.ok) throw new Error("Failed to fetch courses");
        
        const data = await response.json();
        setCourses(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  return (
    <aside className={styles.sidebar}>
      <div className={styles.courseList}>
        {loading ? (
          <p>Loading courses...</p>
        ) : error ? (
          <p>Error: {error}</p>
        ) : courses.length > 0 ? (
          courses.map((course) => (
            <div
            key={course.course_id}
            className={styles.courseButton}
            onClick={() => onCourseSelect({
              course_id: course.course_id,  
              title: course.course_name,    
            })}
          >
  <span>{course.course_name}</span>
  <button className={styles.goToCourseButton}>Go To Course Page</button>
</div>

          ))
        ) : (
          <p>No courses available</p>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
