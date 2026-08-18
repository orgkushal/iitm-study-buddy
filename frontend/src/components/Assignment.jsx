import React, { useState, useEffect } from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import { Button } from "../components/button";

const Assignment = ({ courseId, weekNumber }) => {
  const [assignments, setAssignments] = useState([]);
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [assignmentId, setAssignmentId] = useState(null); // holds score and feedback

  const baseURL = "http://127.0.0.1:5000";
  useEffect(() => {
    if (courseId && weekNumber) {
      fetch(`${baseURL}/api/courses/${courseId}/weeks/${weekNumber}/assignments`)
        .then((res) => {
          if (!res.ok) throw new Error("Network response was not ok");
          return res.json();
        })
        .then((data) => {
          setAssignments(data.assignments || []);
          setAssignmentId(data.assignments[0].assignment_id);
          setLoading(false);
        })
        .catch((error) => {
          console.error("Error fetching assignments:", error);
          setLoading(false);
        });
    }
  }, [courseId, weekNumber]);

  const handleChange = (questionId, answer, isMultiSelect) => {
    setResponses((prev) => {
      const updatedResponses = { ...prev };
      if (isMultiSelect) {
        updatedResponses[questionId] = updatedResponses[questionId] || [];
        if (updatedResponses[questionId].includes(answer)) {
          updatedResponses[questionId] = updatedResponses[questionId].filter(
            (a) => a !== answer
          );
        } else {
          updatedResponses[questionId].push(answer);
        }
      } else {
        updatedResponses[questionId] = [answer];
      }
      return updatedResponses;
    });
  };

  const handleSubmit = () => {
    console.log("Submitting responses:", responses);
    fetch(`${baseURL}/api/assignment/${assignmentId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ responses }),
    })
      .then((res) => res.json())
      .then((data) => {
        setResult(data);
        alert("Assignment has been submitted successfully!"); // Alert message
      })
      .catch(() => alert("Error submitting responses"));
  };

  return (
    <div className="p-4 space-y-6">
      {loading ? (
        <p>Loading assignments...</p>
      ) : assignments.length === 0 ? (
        <p className="text-center text-gray-600">No assignments available for this week.</p>
      ) : (
        <>
          {assignments.map((assignment) => (
            <Card key={assignment.assignment_id}>
              <CardContent className="p-4">
                <h2 className="text-xl font-bold mb-3">{assignment.title}</h2>
                {assignment.questions.map((question, index) => (
                  <div key={index} className="mb-4">
                    <p className="font-medium">{question.text}</p>
                    <div className="space-y-2 mt-2">
                      {question.options.map((option) => (
                        <label key={option} className="flex items-center gap-2">
                          <input
                            type={question.type === "MSQ" ? "checkbox" : "radio"}
                            name={
                              question.type === "MSQ"
                                ? `${question.question_id}-${option}`
                                : `question-${question.question_id}`
                            }
                            value={option}
                            checked={
                              responses[question.question_id]?.includes(option) || false
                            }
                            onChange={() =>
                              handleChange(
                                question.question_id,
                                option,
                                question.type === "MSQ"
                              )
                            }
                          />
                          {option}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}

          {assignments.length > 0 && !result && (
            <Button onClick={handleSubmit} className="w-full mt-4">
              Submit
            </Button>
          )}

          {/* Result Section */}
          {result && (
            <div className="mt-6 space-y-4">
              <h3 className="text-2xl font-bold text-green-600">
                Score: {result.score}
              </h3>
              {result.feedback.map((item) => (
                <div
                  key={item.question_id}
                  className={`p-3 rounded-lg ${
                    item.correct ? "bg-green-100" : "bg-red-100"
                  }`}
                >
                  <p>
                    <strong>Question ID:</strong> {item.question_id}
                  </p>
                  <p>
                    <strong>Your Answer:</strong> {item.submitted_answer}
                  </p>
                  <p>
                    <strong>Correct Answer:</strong> {item.correct_answer}
                  </p>
                  <p>
                    <strong>Result:</strong> {item.remark}
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Assignment;
