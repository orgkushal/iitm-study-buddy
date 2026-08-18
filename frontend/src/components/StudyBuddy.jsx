import React, { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";

const StudyBuddy = ({ initialMessage }) => {
  const [showStudyBuddy, setShowStudyBuddy] = useState(false);
  const [buddyMessage, setBuddyMessage] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [error, setError] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [isLarge, setIsLarge] = useState(false);

  useEffect(() => {
    if (initialMessage) {
      setChatMessages([{ sender: "Study Buddy", text: initialMessage }]);
    }
  }, [initialMessage]);

  const handleStudyBuddyClick = () => {
    setShowStudyBuddy(true);
  };

  const closeStudyBuddy = () => {
    setShowStudyBuddy(false);
  };

  const toggleSize = () => {
    setIsLarge(!isLarge);
  };

  const handleSendMessage = async () => {
    if (buddyMessage.trim() !== "") {
      setChatMessages((prev) => [...prev, { sender: "You", text: buddyMessage }]);
      setBuddyMessage("");
      setError(null);
      setIsTyping(true);
      
      try {
        const baseURL="http://127.0.0.1:5000"
        const response = await fetch(baseURL+"/api/chatbot/query", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: buddyMessage })
        });
        
        if (response.error) {
          throw new Error("Failed to get response from Study Buddy");
        }

        const data = await response.json();
        setChatMessages((prev) => [...prev, { sender: "Study Buddy", text: data.answer }]);
      } catch (error) {
        console.error("Error fetching Study Buddy response:", error);
        setError("Study Buddy is not available at the moment.");
        setChatMessages((prev) => [...prev, { sender: "Study Buddy", text: "Study Buddy is not available at the moment." }]);
      }
      
      setIsTyping(false);
    }
  };

  return (
    <>
      <button 
        onClick={handleStudyBuddyClick}
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          backgroundColor: '#2563eb',
          color: 'white',
          border: 'none',
          borderRadius: '50%',
          width: '60px',
          height: '60px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
          cursor: 'pointer',
          zIndex: 1000
        }}
      >
        <span style={{ fontSize: '24px' }}>🤖</span>
      </button>
      
      {showStudyBuddy && (
        <div style={{
          position: 'fixed',
          bottom: '90px',
          right: '20px',
          width: isLarge ? '400px' : '300px',
          height: isLarge ? '500px' : '400px',
          backgroundColor: 'white',
          borderRadius: '10px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 1000
        }}>
          <div style={{
            padding: '10px',
            backgroundColor: '#2563eb',
            color: 'white',
            borderTopLeftRadius: '10px',
            borderTopRightRadius: '10px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span>🤖 Study Buddy</span>
            <div>
              <button 
                onClick={toggleSize}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'white',
                  fontSize: '16px',
                  cursor: 'pointer',
                  marginRight: '10px'
                }}
              >
                {isLarge ? '🔽' : '🔼'}
              </button>
              <button 
                onClick={closeStudyBuddy}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'white',
                  fontSize: '16px',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>
          </div>
          
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '10px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}>
            {chatMessages.map((msg, index) => (
              <div 
                key={index}
                style={{
                  alignSelf: msg.sender === "You" ? 'flex-end' : 'flex-start',
                  backgroundColor: msg.sender === "You" ? '#e2f0ff' : '#f0f0f0',
                  padding: '8px 12px',
                  borderRadius: '12px',
                  maxWidth: '80%'
                }}
              >
                <div style={{ fontWeight: 'bold', fontSize: '12px' }}>{msg.sender}</div>
                <ReactMarkdown>{msg.text}</ReactMarkdown>
              </div>
            ))}
            {isTyping && (
              <div style={{ alignSelf: 'flex-start', fontStyle: 'italic', color: '#718096' }}>
                Study Buddy is typing...
              </div>
            )}
            {error && (
              <div style={{ textAlign: 'center', color: 'red', marginTop: '10px' }}>{error}</div>
            )}
          </div>
          
          <div style={{
            display: 'flex',
            padding: '10px',
            borderTop: '1px solid #e2e8f0'
          }}>
            <input
              type="text"
              value={buddyMessage}
              onChange={(e) => setBuddyMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Type your message..."
              style={{
                flex: 1,
                padding: '8px 12px',
                border: '1px solid #e2e8f0',
                borderRadius: '20px',
                marginRight: '8px'
              }}
            />
            <button
              onClick={handleSendMessage}
              disabled={!buddyMessage.trim()}
              style={{
                backgroundColor: buddyMessage.trim() ? '#2563eb' : '#a0aec0',
                color: 'white',
                border: 'none',
                borderRadius: '20px',
                padding: '8px 16px',
                cursor: buddyMessage.trim() ? 'pointer' : 'not-allowed'
              }}
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default StudyBuddy;
