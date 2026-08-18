import React, { useState } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar_courseoverview";
import MainContent from "./MainContent";
import StudyBuddy from "../components/StudyBuddy";
import styles from "./CourseOverview.module.css";

const CourseOverview = () => {
  const [selectedCourse, setSelectedCourse] = useState(null);

  const handleCourseSelect = (course) => {
    console.log("Course selected in CourseOverview:", course); 
    setSelectedCourse(course); 
  };

  return (
    <div className={styles.courseOverview}>
      <Header />
      <div className={styles.contentWrapper} style={{ paddingTop: '4rem' }}>
        <Sidebar onCourseSelect={handleCourseSelect} />
        {selectedCourse && <MainContent course={selectedCourse} />}
        <StudyBuddy />
      </div>
    </div>
  );
};

export default CourseOverview;
