import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import StudyBuddy from "../components/StudyBuddy";
import CourseDetails from "../components/CourseDetails";

const MyCourses = () => {
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  return (
    <div style={{ paddingTop: '70px' }}>
      <Header />
      <div style={{ padding: '20px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>CURRENT COURSES</h2>
        <div style={styles.container}>
          <div style={styles.mainContent}>
            <Sidebar onCourseSelect={setSelectedCourse} />
            {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
            {selectedCourse && <CourseDetails selectedCourse={selectedCourse} setErrorMessage={setErrorMessage} />}
          </div>
          <StudyBuddy />
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { display: "flex", flexDirection: "column", height: "100vh", backgroundColor: "#f8f9fa" },
  mainContent: { display: "flex", marginTop: "20px", width: "80%" }
};

export default MyCourses;