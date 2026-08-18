import React, { useState } from "react";

const LectureSelection = ({ selectedWeek, courseContent, setSelectedLecture }) => {
  const [lectureUrl, setLectureUrl] = useState("");

  const handleSelectChange = (e) => {
    const url = e.target.value;
    setSelectedLecture(url);
    setLectureUrl(url);
  };

  // Helper function to convert a standard YouTube URL to an embeddable URL
  const getEmbedUrl = (url) => {
    if (!url) return "";
    const videoId = url.split("v=")[1]?.split("&")[0];
    return `https://www.youtube.com/embed/${videoId}`;
  };

  return (
    <div>
      <h3>Select a lecture:</h3>
      <select onChange={handleSelectChange}>
        <option value="">-- Select a Lecture --</option>
        {courseContent[selectedWeek - 1]?.lectures.map((lecture, index) => (
          <option key={index} value={lecture.lecture_url}>
            {lecture.title}
          </option>
        ))}
      </select>

      {lectureUrl && (
        <div style={{ marginTop: "20px" }}>
          <iframe
            width="560"
            height="315"
            src={getEmbedUrl(lectureUrl)}
            title="YouTube Lecture"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
      )}
    </div>
  );
};

export default LectureSelection;