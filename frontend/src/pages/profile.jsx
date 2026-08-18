import React, { useState, useEffect } from "react";
import Header from "./Header";
import axios from "axios";
import profilePic from "../static/iitm_logo-removebg-preview.png";
import "./Profile.css"; // Import the CSS file

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: "Software engineering Project",
    email: "Team05@gmail.com",
    phone: "+91 1234567890",
    dob: "2000-01-01", // Default DOB
    degree: "BS in Data Science",
    enrollmentYear: "2021",
  });
  const [editedData, setEditedData] = useState({});
  const [message, setMessage] = useState({ text: "", type: "" });

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const response = await axios.get("http://127.0.0.1:5000/api/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.data) {
          const profile = response.data.profile || {};
          setProfileData({
            name: profile.name || "Software engineering Project",
            email: response.data.email || "Team05@gmail.com",
            phone: profile.phone_no || "+91 1234567890",
            dob: profile.dob || "2000-01-01",
            degree: "BS in Data Science",
            enrollmentYear: profile.created_at
              ? new Date(profile.created_at).getFullYear().toString()
              : "2021",
          });
        }
      } catch (error) {
        console.error("Error fetching profile data:", error);
      }
    };

    fetchProfileData();
  }, []);

  const handleEditClick = () => {
    setIsEditing(true);
    setEditedData({ ...profileData });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setMessage({ text: "", type: "" });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedData({
      ...editedData,
      [name]: value,
    });
  };

  const handleSaveProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setMessage({ text: "You must be logged in to update your profile", type: "error" });
        return;
      }

      const response = await axios.post(
        "http://127.0.0.1:5000/api/profile",
        {
          name: editedData.name,
          phone_no: editedData.phone,
          dob: editedData.dob,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 200) {
        setProfileData(editedData);
        setIsEditing(false);
        setMessage({ text: "Profile updated successfully!", type: "success" });

        setTimeout(() => {
          setMessage({ text: "", type: "" });
        }, 3000);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      setMessage({
        text: error.response?.data?.error || "Failed to update profile. Please try again.",
        type: "error",
      });
    }
  };

  return (
    <div>
      <Header />
      <div className="profile-container">
        <div className="profile-card">
          <img src={profilePic} alt="Profile" className="profile-pic" />

          {isEditing ? (
            <div className="user-info">
              <input type="text" name="name" value={editedData.name} onChange={handleInputChange} className="input" />
              <input type="email" name="email" value={editedData.email} className="input" disabled />
              <input type="text" name="phone" value={editedData.phone} onChange={handleInputChange} className="input" />
              <input type="date" name="dob" value={editedData.dob} onChange={handleInputChange} className="input" />
              <input type="text" name="degree" value={editedData.degree} className="input" />
              <input type="text" name="enrollmentYear" value={editedData.enrollmentYear} className="input" disabled />

              <button onClick={handleSaveProfile} className="save-button">
                Save Changes
              </button>
              <button onClick={handleCancelEdit} className="cancel-button">
                Cancel
              </button>

              {message.text && <div className={message.type === "success" ? "success-message" : "error-message"}>{message.text}</div>}
            </div>
          ) : (
            <div className="user-info">
              <p className="user-info-label">{profileData.name}</p>
              <p>{profileData.email}</p>
              <p>Phone: {profileData.phone}</p>
              <p>DOB: {profileData.dob}</p>
              <p>Degree: {profileData.degree}</p>
              <p>Enrollment Year: {profileData.enrollmentYear}</p>

              <button onClick={handleEditClick} className="edit-button">
                Edit Profile
              </button>

              {message.text && message.type === "success" && <div className="success-message">{message.text}</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
