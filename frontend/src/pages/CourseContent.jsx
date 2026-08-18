import React, { useState, useEffect } from "react";
import Header from "./Header2";
import styles from "./CourseContent.module.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const CourseContent = () => {
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  const [courses, setCourses] = useState([]); 
  const [selectedCourse, setSelectedCourse] = useState(null); 
  const [courseData, setCourseData] = useState(null); 
  const [selectedWeek, setSelectedWeek] = useState(null); 
  const [selectedLecture, setSelectedLecture] = useState(null); 
  const [showModal, setShowModal] = useState(false); 


  const [newWeek, setNewWeek] = useState("");
  const [newLecture, setNewLecture] = useState("");
  const [newLectureLink, setNewLectureLink] = useState("");
  const [selectedWeekForLecture, setSelectedWeekForLecture] = useState(null);

  const [gradedAssignments, setGradedAssignments] = useState(null);

  const [selectedWeekForAssignment, setSelectedWeekForAssignment] = useState(null); 
  const [assignmentFile, setAssignmentFile] = useState(null); 

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get("http://127.0.0.1:5000/api/courses");
        setCourses(response.data);
      } catch (error) {
        console.error("Error fetching courses:", error.response || error.message);
        setError("Failed to fetch courses.");
      }
    };
    fetchCourses();
  }, []);

  
  const loadCourseData = async (courseId) => {
    try {
      const response = await axios.get(`http://127.0.0.1:5000/api/courses/${courseId}`);
      const data = response.data;
      setCourseData(data);  
      setSelectedWeek(null);
      setSelectedLecture(null);
        
    } catch (error) {
      console.error("Error fetching course data:", error.response || error.message);
      setError("Failed to fetch course data.");
    }
  };

  useEffect(() => {
    if (selectedCourse) {
      loadCourseData(selectedCourse.course_id);  
    } else {
      setCourseData(null);  
    }
  }, [selectedCourse]);

  
  const handleCourseSelect = (courseId) => {
    const foundCourse = courses.find((course) => course.course_id === courseId);
    
    
    setSelectedCourse(foundCourse || null);
    setCourseData(null); 
    setSelectedWeek(null); 
    setSelectedLecture(null);
  };

  const handleAddWeek = async () => {
    if (newWeek.trim() === "" || !selectedCourse) return;

    try {
      await axios.post(
        `http://127.0.0.1:5000/api/courses/${selectedCourse.course_id}/add_week`,
        { week_number: newWeek }
      );

      
      await loadCourseData(selectedCourse.course_id);

      alert(`Week ${newWeek} has been added successfully!`);
      setNewWeek("");
    } catch (error) {
      console.error("Error adding week:", error.response || error.message);
    }
  };

  const handleAddLecture = async () => {
    if (!selectedWeekForLecture || !newLecture.trim() || !newLectureLink.trim() || !selectedCourse) {
      console.error("Please select a week and provide valid lecture details.");
      return;
    }
  
    try {
      await axios.post(
        `http://127.0.0.1:5000/api/courses/${selectedCourse.course_id}/weeks/${selectedWeekForLecture}/add_lecture`,
        {
          lecture_title: newLecture,
          lecture_url: newLectureLink,
        }
      );
  
      await loadCourseData(selectedCourse.course_id);
      alert(`Lecture "${newLecture}" for Week ${selectedWeekForLecture} has been added!`);
      setNewLecture("");
      setNewLectureLink("");
      setSelectedWeekForLecture("");
    } catch (error) {
      console.error("Error adding lecture:", error.response || error.message);
      console.log({
        selectedCourseId: selectedCourse.course_id,
        selectedWeekForLecture,
        newLecture,
        newLectureLink,
      });
    }
  };
  

  
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    setAssignmentFile(file);
  };

  
  const handleUploadAssignment = async () => {
    if (!assignmentFile || !selectedCourse || !selectedWeekForAssignment) {
      console.error("Please select a course, select a week for the assignment, and upload a valid assignment JSON file.");
      return;
    }
  
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const jsonContent = JSON.parse(e.target.result);
  
          
          await axios.post(
            `http://127.0.0.1:5000/api/courses/${selectedCourse.course_id}/weeks/${selectedWeekForAssignment}/assignments`,
            jsonContent
          );
          
          alert(`Assignment for Week ${selectedWeekForAssignment} has been uploaded successfully!`);
          console.log("Assignment uploaded successfully!");
        } catch (error) {
          console.error("Error uploading assignment:", error.response || error.message);
        }
      };
  
      
      reader.readAsText(assignmentFile);
  
    } catch (error) {
      console.error("Error uploading assignment:", error.response || error.message);
    }
  };
  const handleViewGradedAssignment = async (weekNumber) => {
    try {
  
      const response = await axios.get(
        `http://127.0.0.1:5000/api/courses/${selectedCourse.course_id}/weeks/${weekNumber}/assignments`
      );
  
      setGradedAssignments(response.data.assignments);
      
      setSelectedWeek(weekNumber);
      setSelectedLecture(null);
  
    } catch (error) {
      console.error("Error fetching graded assignments:", error.response || error.message);
    }
  };
  
  const getEmbedUrl = (url) => {
    if (!url) return "";
  
    let videoId;
  
    // Handle YouTube watch URLs (e.g., https://www.youtube.com/watch?v=NVg3bRE8q8U)
    if (url.includes("youtube.com/watch")) {
      const urlParams = new URLSearchParams(new URL(url).search);
      videoId = urlParams.get("v");
    }
    
    // Handle YouTube shortened URLs (e.g., https://youtu.be/NVg3bRE8q8U)
    else if (url.includes("youtu.be")) {
      videoId = url.split("youtu.be/")[1]?.split("?")[0];
    }
  
    // Return the embedded URL if videoId exists, otherwise return an empty string
    return videoId ? `https://www.youtube.com/embed/${videoId}` : "";
  };
  

  return (
    <div className={styles.courseContent}>
      <Header />

      <div className={styles.contentWrapper}>
        {/* COURSE DROPDOWN */}
        <div className={styles.courseSelection}>
          <label>Select Course:</label>
          <select
            value={selectedCourse?.course_id || ""}
            onChange={(e) => handleCourseSelect(Number(e.target.value))}
          >
            <option value="">-- Select a Course --</option>
            {courses.map((course) => (
              <option key={course.course_id} value={course.course_id}>
                {course.course_name}
              </option>
            ))}
          </select>
        </div>

        {/* WEEK LIST */}
        <div className={styles.weekList}>
  <div className={styles.courseTitle}>COURSE CONTENT</div>
  {courseData?.weeks?.map((week) => (
    <div key={week.weekNumber} className={styles.weekItem}>
      <div onClick={() => setSelectedWeek(week.weekNumber)}>
        WEEK {week.weekNumber}
      </div>

      {selectedWeek === week.weekNumber && (
        <div className={styles.lectureDropdown}>
          {week.lectures.map((lecture, lectureIndex) => (
            <div
              key={lectureIndex}
              onClick={() => setSelectedLecture(lectureIndex)}
            >
              {lecture.title}
            </div>
          ))}
        </div>
      )}

      {/* New "View Graded Assignment" button for each week */}
      <button
        className={styles.viewGradedButton}
        onClick={() => handleViewGradedAssignment(week.weekNumber)}
      >
        View Graded Assignment
      </button>
    </div>
  ))}
</div>


        {/* LECTURE OR ASSIGNMENT DETAILS */}
<div className={styles.courseDetails}>
  {selectedWeek !== null && selectedLecture === null && gradedAssignments ? (
    <div>
      <h3>Graded Assignments for Week {selectedWeek}</h3>
      {gradedAssignments.length > 0 ? (
        gradedAssignments.map((assignment) => (
          <div key={assignment.assignment_id}>
            <h4>{assignment.title}</h4>
            <p>Max Score: {assignment.max_score}</p>
            <p>Due Date: {assignment.due_date}</p>
            <h5>Questions:</h5>
            <ul>
              {assignment.questions.map((question) => (
                <li key={question.question_id}>
                  <p>Q: {question.text}</p>
                  <p>Type: {question.type}</p>
                  {question.options && (
                    <div>
                      <p>Options:</p>
                      <ul>
                        {question.options.map((option, index) => (
                          <li key={index}>{option}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <p>Correct Answers: {question.correct_answers.join(", ")}</p>
                </li>
              ))}
            </ul>
          </div>
        ))
      ) : (
        <p>No graded assignments available for this week.</p>
      )}
    </div>
  ) : selectedWeek !== null && selectedLecture !== null ? (
    (() => {
      const foundWeek = courseData?.weeks?.find(
        (week) => week.weekNumber === selectedWeek
      );
      if (!foundWeek) {
        return <div>No week found with the selected week number.</div>;
      }

      const lecture = foundWeek.lectures[selectedLecture];
      if (!lecture) {
        return <div>No lecture found for this week.</div>;
      }

      return (
        <div>
          <div>{lecture.title}</div>
          {lecture.lectureLink && (
          <div className={styles.lectureVideo}>
            <iframe
              width="560"
              height="315"
              src={getEmbedUrl(lecture.lectureLink)}  
              title={lecture.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        )}
        </div>
      );
    })()
  ) : (
    <div>Select a week and lecture to view details.</div>
  )}
</div>


        {/* BUTTON TO OPEN MODAL */}
        <div className={styles.addButton}>
          <button onClick={() => setShowModal(true)}>+ Add Week or Lecture</button>
        </div>
      </div>

      {/* MODAL: ADD WEEK / LECTURE */}
      {showModal && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <button
              className={styles.closeModal}
              onClick={() => setShowModal(false)}
            >
              
            </button>

            <div>
              <h3>Add Week</h3>
              <input
                type="number"
                value={newWeek}
                placeholder="Enter Week Number"
                onChange={(e) => setNewWeek(e.target.value)}
              />
              <button onClick={handleAddWeek}>Add Week</button>
            </div>

            <div>
              <h3>Add Lecture</h3>
              <select
                value={selectedWeekForLecture || ""}
                onChange={(e) => setSelectedWeekForLecture(e.target.value)}
              >
                <option value="">-- Select Week --</option>
                {courseData?.weeks?.map((week) => (
                  <option key={week.weekId} value={week.weekId}>
                    Week {week.weekNumber}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={newLecture}
                placeholder="Enter Lecture Title"
                onChange={(e) => setNewLecture(e.target.value)}
              />
              <input
                type="text"
                value={newLectureLink}
                placeholder="Enter Lecture URL"
                onChange={(e) => setNewLectureLink(e.target.value)}
              />
              <button onClick={handleAddLecture}>Add Lecture</button>
            </div>

            <div>
              <h3>Upload Assignment JSON</h3>
              <select
                value={selectedWeekForAssignment || ""}
                onChange={(e) => setSelectedWeekForAssignment(e.target.value)}
              >
                <option value="">-- Select Week for Assignment --</option>
                {courseData?.weeks?.map((week) => (
                  <option key={week.weekNumber} value={week.weekNumber}>
                    Week {week.weekNumber}
                  </option>
                ))}
              </select>
              <input type="file" accept=".json" onChange={handleFileChange} />
              <button onClick={handleUploadAssignment}>
                Upload Assignment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseContent;