import React, { useState, useEffect } from "react";
import axios from "axios";
import Assignment from "../components/Assignment";
import LectureSelection from "./LectureSelection";

const CourseDetails = ({ selectedCourse, setErrorMessage }) => {
  const [courseContent, setCourseContent] = useState([]);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [selectedLecture, setSelectedLecture] = useState(null);
  const [selectedAssignment, setSelectedAssignment] = useState(false);
  const [courseId, setCourseId] = useState(null);
  const [displayLectures, setDisplayLectures] = useState(false);
  console.log("Selected course:", selectedCourse);
  

  useEffect(() => {
    if (selectedCourse) {
      console.log("Fetching course content for:", selectedCourse);
      axios
        .get(`http://127.0.0.1:5000/api/courses`)
        .then((response) => {
          const courses = response.data;
          const course = courses.find(
            (course) => course.course_name === getReadableCourseTitle(selectedCourse)
          );
          if (course) {
            setCourseId(course.course_id);
            return axios.get(`http://127.0.0.1:5000/api/lectures/${course.course_id}`);
          } else {
            throw new Error("Course not found");
          }
        })
        .then((response) => {
          setCourseContent(response.data.weeks);
        })
        .catch((error) => {
          console.error("Error fetching course content:", error);
          setErrorMessage("Selected course is not available.");
        });
    }
  }, [selectedCourse]);

  const handleWeekClick = (weekNumber) => {
    setSelectedWeek(weekNumber);
    setDisplayLectures(true);
    setSelectedLecture(null);
    setSelectedAssignment(false);
  };
  const handleAssignmnet = () => {
    setSelectedAssignment(true);
    setDisplayLectures(false)
  }
  return (
    <div>
      <h2>{getReadableCourseTitle(selectedCourse)}</h2>

      { courseContent!=null && courseContent.map((week, index) => (
        <button key={index} onClick={() => handleWeekClick(week.weekNumber)}>
          Week {week.weekNumber}
        </button>
      ))}
      {selectedWeek !== null && displayLectures && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <LectureSelection selectedWeek={selectedWeek} courseContent={courseContent} setSelectedLecture={setSelectedLecture} />
          <button onClick={() => handleAssignmnet()}>View Graded Assignment</button>
        </div>
      )}
      {selectedAssignment && <Assignment courseId={courseId} weekNumber={selectedWeek} />}
    </div>
  );
};

const getReadableCourseTitle = (courseKey) => {
  switch (courseKey) {
    case "software-engineering": return "Software Engineering";
    case "software-testing": return "Software Testing";
    default: return "";
  }
};

export default CourseDetails;