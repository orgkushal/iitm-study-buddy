import React, { useEffect, useState } from "react";
import styles from "./MainContent.module.css";

// Displaying Week List with Week Number and Date
const WeekList = ({ title, weeks }) => (
  <div className={styles.weekList}>
    <h3 className={styles.weekListTitle}>{title}</h3>
    {weeks.length > 0 ? (
      weeks.map((week, index) => (
        <div key={index} className={styles.week}>
          {`Week ${week.week_number} - Due Date: ${week.due_date}`}
        </div>
      ))
    ) : (
      <p className={styles.emptyMessage}>No weeks</p>
    )}
  </div>
);

const MainContent = ({ course }) => {
  const [completedWeeks, setCompletedWeeks] = useState([]);
  const [pendingWeeks, setPendingWeeks] = useState([]);
  
  useEffect(() => {
    const fetchWeeks = async () => {
      try {
        const baseURL = "http://127.0.0.1:5000";
        const response = await fetch(`${baseURL}/api/weeks/${course.course_id}`);
        const data = await response.json();
        setCompletedWeeks(data.completed_weeks || []);
        setPendingWeeks(data.pending_weeks || []);
      } catch (error) {
        console.error("Error fetching weeks:", error);
      }
    };

    fetchWeeks();
  }, [course.course_id]);

  return (
    <main className={styles.mainContent}>
      <div className={styles.courseContent}>
        <h2 className={styles.courseTitle}>{`${course.title} `}</h2>
        <div className={styles.weekLists}>
          <WeekList title="PENDING WEEK" weeks={pendingWeeks} />
          <WeekList title="COMPLETED WEEK" weeks={completedWeeks} />
        </div>
        <div className={styles.upcomingDeadlines}>
          {/* Additional content can be placed here */}
        </div>
      </div>
    </main>
  );
};

export default MainContent;
