import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "./Header2";
import { useNavigate } from "react-router-dom";
import styles from "./CourseManagement.module.css";
import StudyBuddy from "../components/StudyBuddy";

const CourseManagement = () => {
  const navigate = useNavigate();

  const [courseContentData, setCourseContentData] = useState({
    title: "",
    assignments: [],
    submissions: [],
    stats: {
      submissionsDone: 0,
      submissionsPending: 0,
      currentDeadline: "",
    },
  });

  // Fetch the data from the backend when the component loads
  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        const response = await axios.get("http://127.0.0.1:5000/Assignment_courses/software-engineering"
        ); 
        setCourseContentData(response.data);
      } catch (error) {
        console.error("Error fetching course data:", error);
      }
    };

    fetchCourseData();
  }, []);

  const handleGoToCoursePage = () => {
    navigate("/CourseContent");
  };


 

  return (
    <div className={styles.courseManagement}>
      <Header />
      <main className={styles.main}>
        <h2 className={styles.currentCourses}>CURRENT COURSES</h2>
        <div className={styles.courseContainer}>
          <aside className={styles.courseSidebar}>
            <div className={styles.courseCard}>
              <span>SOFTWARE</span>
              <br />
              <span>ENGINEERING</span>
            </div>
            <button
              className={styles.goToCourseButton}
              onClick={handleGoToCoursePage}
            >
              Go To Course Page
            </button>
          </aside>

          <section className={styles.courseContent}>
            <h3>{courseContentData.title}</h3>

            {/* Assignments Section */}
            <div className={styles.section}>
              <h4 className={styles.sectionTitle}>Assignments</h4>
              <ul className={styles.assignmentList}>
                {courseContentData.assignments.map((assignment, index) => (
                  <li
                    key={index}
                    className={
                      assignment.active
                        ? styles.activeAssignment
                        : styles.inactiveAssignment
                    }
                  >
                    {assignment.name}
                  </li>
                ))}
              </ul>
            </div>

            {/* Submissions Section */}
            <div className={styles.section}>
              <h4 className={styles.sectionTitle}>Submissions</h4>
              <ul className={styles.submissionList}>
                {courseContentData.submissions.map((email, index) => (
                  <li key={index} className={styles.submissionItem}>
                    {email}
                  </li>
                ))}
              </ul>
            </div>

            {/* Stats Section */}
            <div className={styles.section}>
              <h4 className={styles.sectionTitle}>Stats</h4>
              <div className={styles.stats}>
                <p>
                  <strong>Submissions Done:</strong>{" "}
                  {courseContentData.stats.submissionsDone}
                </p>
                <p>
                  <strong>Submissions Pending:</strong>{" "}
                  {courseContentData.stats.submissionsPending}
                </p>
                <p>
                  <strong>Current Deadline:</strong>{" "}
                  {courseContentData.stats.currentDeadline}
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

    
     <StudyBuddy/>
    </div>
  );
};

export default CourseManagement;
