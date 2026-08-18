from flask import jsonify, request
from flask_restful import Resource
from models import db, User, Profile, Lecture, Course,Week,Assignment,Question,AssignmentSubmission
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from pathlib import Path
import json
import os
from rag_utils import *

# Global variables for chatbot components
vectorstore = None
llm = None

class UserProfileAPI(Resource):
    @jwt_required()
    def get(self):
        """Get user profile information"""
        try:
            # Get current user's email from JWT token
            current_user_email = get_jwt_identity()
            user = User.query.filter_by(email=current_user_email).first()
            
            if not user:
                return {"error": "User not found"}, 404
            
            # Get the user's profile
            profile = Profile.query.filter_by(user_id=user.user_id).first()
            
            if not profile:
                return {
                    "user_id": user.user_id,
                    "email": user.email,
                    "role": user.role,
                    "profile": None
                }
            
            return {
                "user_id": user.user_id,
                "email": user.email,
                "role": user.role,
                "profile": {
                    "name": profile.name,
                    "dob": profile.dob.strftime("%Y-%m-%d"),
                    "phone_no": profile.phone_no,
                    "created_at": profile.created_at.strftime("%Y-%m-%d %H:%M:%S")
                }
            }
        except Exception as e:
            return {"error": str(e)}, 500
    @jwt_required()
    def post(self):
        """Create or update user profile"""
        try:
            # Get current user's email from JWT token
            current_user_email = get_jwt_identity()
            user = User.query.filter_by(email=current_user_email).first()

            if not user:
                return {"error": "User not found"}, 404

            data = request.get_json()

            # Validate required fields (now including dob)
            required_fields = ['name', 'dob', 'phone_no']
            for field in required_fields:
                if field not in data:
                    return {"error": f"Missing required field: {field}"}, 400

            # Check if profile exists
            profile = Profile.query.filter_by(user_id=user.user_id).first()

            if profile:
                # Update existing profile
                profile.name = data['name']
                profile.dob = datetime.strptime(data['dob'], "%Y-%m-%d")
                profile.phone_no = data['phone_no']
            else:
                # Create new profile
                profile = Profile(
                    user_id=user.user_id,
                    name=data['name'],
                    dob=datetime.strptime(data['dob'], "%Y-%m-%d"),
                    phone_no=data['phone_no'],
                    created_at=datetime.now()
                )
                db.session.add(profile)

            db.session.commit()

            return {
                "message": "Profile updated successfully",
                "profile": {
                    "name": profile.name,
                    "dob": profile.dob.strftime("%Y-%m-%d"),
                    "phone_no": profile.phone_no,
                    "created_at": profile.created_at.strftime("%Y-%m-%d %H:%M:%S")
                }
            }
        except Exception as e:
            db.session.rollback()
            return {"error": str(e)}, 500


class InstructorProfileAPI(Resource):
    @jwt_required()
    def get(self):
        """Get instructor-specific profile information"""
        try:
            current_user_email = get_jwt_identity()
            user = User.query.filter_by(email=current_user_email).first()
            
            if not user or user.role != 'instructor':
                return {"error": "Unauthorized access"}, 403
            
            # Get instructor's courses
            courses = [
                {
                    "instructor_id": instructor.instructor_id,
                    "course_id": instructor.course_id,
                    "created_at": instructor.created_at.strftime("%Y-%m-%d %H:%M:%S")
                }
                for instructor in user.course_instructors
            ]
            
            return {
                "user_id": user.user_id,
                "email": user.email,
                "courses": courses,
                "total_courses": len(courses)
            }
        except Exception as e:
            return {"error": str(e)}, 500

class StudentProfileAPI(Resource):
    @jwt_required()
    def get(self):
        """Get student-specific profile information"""
        try:
            current_user_email = get_jwt_identity()
            user = User.query.filter_by(email=current_user_email).first()
            
            if not user or user.role != 'student':
                return {"error": "Unauthorized access"}, 403
            
          
            return {
                "user_id": user.user_id,
                "email": user.email,
                "role": "student",
                "enrollment_date": user.created_at.strftime("%Y-%m-%d")
            }
        except Exception as e:
            return {"error": str(e)}, 500
        

# ___________________________ DUE DAtes for Assignments___________________________

class CourseAssignmentsAPI(Resource):
    @jwt_required()
    def get(self, course_id):
        """Get all assignment due dates for a specific course"""
        try:
            # Fetch assignments for the given course_id
            assignments = Assignment.query.filter_by(course_id=course_id).all()
            
            if not assignments:
                return {"message": "No assignments found for this course"}, 404
            
            # Prepare the response
            assignments_data = [
                {
                    "assignment_id": assignment.assignment_id,
                    "title": assignment.title,
                    "due_date": assignment.due_date.strftime("%d/%m/%Y"),
                    "max_score": assignment.max_score
                }
                for assignment in assignments
            ]
            
            return jsonify(assignments_data)

        except Exception as e:
            return {"error": str(e)}, 500
        

#-----------------------------------------Assignment Submission API-----------------------------------------
# def normalize_answer(answer):
#     try:
#         # Convert to float first, then to int if possible
#         num = float(answer)
#         return int(num) if num.is_integer() else num
#     except ValueError:
#         return str(answer).strip().lower()


def normalize_answer(answer):
    print("************",answer)
    if type(answer) == list and len(answer) > 1:
        answer = [str(a).strip().lower() for a in answer]
    else:
        answer = str(answer).strip().lower()
    return answer

class AssignmentSubmissionAPI(Resource):
    def post(self, assignment_id):
        user_id = 1  # Replace with actual user/session

        try:
            data = request.get_json()
            if not data or "responses" not in data:
                return {"message": "Invalid request. 'responses' field is required."}, 400

            assignment = Assignment.query.filter_by(assignment_id=assignment_id).first()
            if not assignment:
                return {"message": "Assignment not found."}, 404

            questions = Question.query.filter_by(assignment_id=assignment_id).all()
            if not questions:
                return {"message": "No questions found for this assignment."}, 404

            submission_answers = data["responses"]
            total_score = assignment.max_score
            per_question_score = total_score / len(questions)

            score = 0
            feedback = []

            for question in questions:
                qid = str(question.question_id)
                submitted_answer = submission_answers.get(qid, [None])

                if submitted_answer is None:
                    feedback.append({
                        "question_id": qid,
                        "correct": False,
                        "submitted_answer": None,
                        "correct_answer": question.correct_answers,
                        "remark": "No answer submitted."
                    })
                    continue

                submitted_answer = normalize_answer(submitted_answer)
                correct_answer = normalize_answer(question.correct_answers)

                is_correct = submitted_answer == correct_answer
                if is_correct:
                    score += per_question_score

                feedback.append({
                    "question_id": qid,
                    "correct": is_correct,
                    "submitted_answer": submitted_answer,
                    "correct_answer": correct_answer,
                    "remark": "Correct!" if is_correct else "Incorrect"
                })

            # Save submission
            submission = AssignmentSubmission(
                assignment_id=assignment_id,
                user_id=user_id,
                submitted_at=datetime.utcnow(),
                answers=json.dumps(submission_answers),
                score=round(score, 2),  # rounding to 2 decimal places
            )

            db.session.add(submission)
            db.session.commit()

            return {
                "message": "Submission recorded successfully.",
                "submission_id": submission.submission_id,
                "submitted_at": submission.submitted_at.strftime("%Y-%m-%d %H:%M:%S"),
                "score": round(score, 2),
                "feedback": feedback
            }, 200

        except Exception as e:
            db.session.rollback()
            return {"message": "An error occurred.", "error": str(e)}, 500


class AssignmentAPI(Resource):
    def get(self, course_id, week_number):
        
        week = Week.query.filter_by(course_id=course_id, week_number=week_number).first()

        if not week:
            return {"message": "Week not found"}, 404
        
        
        assignment = Assignment.query.filter_by(week_id=week.week_id).first()

        if not assignment:
            return {"message": "Assignment not found for this week"}, 404
        
        
        assignment_data = {
            "id": assignment.assignment_id,
            "title": assignment.title,
            "due_date": assignment.due_date.strftime('%Y-%m-%d'),
            "max_score": assignment.max_score,
            "questions": [{"question_text": q.question_text, "options": q.options} for q in assignment.questions]
        }

        return {
            "status": "success",
            "data": assignment_data
        }, 200



class LectureListAPI(Resource):
    def get(self, course_id):
        course = Course.query.get(course_id)
        if not course:
            return {"message": "Course not found"}, 202

        
        weeks = Week.query.filter_by(course_id=course_id).order_by(Week.week_number).all()

        if not weeks:
            return {"message": "No weeks found for this course"}, 202

        
        week_data = []
        for week in weeks:
            lectures = Lecture.query.filter_by(week_id=week.week_id).all()
            lecture_data = [{"id": lecture.lecture_id, "title": lecture.lecture_title, "lecture_url": lecture.lecture_url} for lecture in lectures]

            week_data.append({
                
                "weekNumber": week.week_number,
                "lectures": lecture_data
            })

        return {
            "courseTitle": course.course_name,  
            "weeks": week_data
        }, 200



class LectureDetailAPI(Resource):
    def get(self, course_id, lecture_id):
        # Get the specific lecture by course and lecture ID
        lecture = Lecture.query.filter_by(course_id=course_id, lecture_id=lecture_id).first()

        if not lecture:
            return {"message": "Lecture not found"}, 404
        
        
        lecture_data = {
            "id": lecture.lecture_id,
            "title": lecture.lecture_title,
            "url": lecture.lecture_url,
            "transcript": lecture.lecture_transcript,
            "weekNumber": lecture.week.week_number
        }

        return {
            "status": "success",
            "data": lecture_data
        }, 200



# Chatbot API Endpoints




# Helper functions for lecture content
def get_lecture_content(lecture_id):
    """
    ye wala content ke liye hai
    """
    try:
        lecture = Lecture.query.get(lecture_id)
        if not lecture:
            return "No content available"
        
        return {
            'description': lecture.lecture_description,
            'type': 'text',
            'content': lecture.lecture_description,
            'uploadDate': lecture.lecture_uploaded_date.strftime('%Y-%m-%d')
        }
    except Exception as e:
        print(f"Error getting lecture content: {str(e)}")
        return "Error retrieving content"

def get_lecture_resources(lecture_id):
    """
    ye addition rescouces k liye hai
    """
    try:
        lecture = Lecture.query.get(lecture_id)
        if not lecture:
            return []
        
        return [
            {
                'type': 'pdf',
                'title': f'Lecture {lecture_id} Notes',
                'url': f'/resources/lecture_{lecture_id}/notes.pdf'
            },
            {
                'type': 'video',
                'title': f'Lecture {lecture_id} Recording',
                'url': f'https://example.com/lectures/{lecture_id}/video'
            }
        ]
    except Exception as e:
        print(f"Error getting lecture resources: {str(e)}")
        return []

def get_week_number(date):
    """
    Calculate week number based on the date
    """
    if not date:
        return 1
    
    reference_date = datetime(date.year, 1, 1).date()
    delta = date - reference_date
    return (delta.days // 7) + 1

class LectureDetailAPI(Resource):
    def get(self, course_id, lecture_id):
        try:
            lecture = Lecture.query.filter_by(
                course_id=course_id,
                lecture_id=lecture_id
            ).first()
            
            if not lecture:
                return {
                    'status': 'error',
                    'message': 'Lecture not found'
                }, 404

            lecture_data = {
                'id': lecture.lecture_id,
                'title': lecture.lecture_title,
                'description': lecture.lecture_description,
                'uploadDate': lecture.lecture_uploaded_date.strftime('%Y-%m-%d'),
                'content': get_lecture_content(lecture.lecture_id),
                'resources': get_lecture_resources(lecture.lecture_id)
            }

            return {
                'status': 'success',
                'data': lecture_data
            }, 200

        except Exception as e:
            return {
                'status': 'error',
                'message': str(e)
            }, 500
        
# Chatbot API Endpoints
class CreateKnowledgeBaseAPI(Resource):
    def post(self):
        """Creates a knowledge base (vectorstore) with categorized metadata including PDFs, transcripts, stress management, and general FAQs."""
        global vectorstore

        try:
            base_folder = os.getcwd()  # Use the current working directory as base
            
            # Process PDFs (General FAQ and Stress Management)
            pdf_folder = os.path.join(base_folder, "PDFs")
            faq_chunks = process_folder(os.path.join(pdf_folder, "FAQ"), "General FAQ")
            stress_chunks = process_folder(os.path.join(pdf_folder, "Stress Management"), "Stress Management")

            # Process Transcripts (Structured by Subject and Week)
            transcript_folder = os.path.join(base_folder, "Transcript")
            transcript_chunks = process_folder(transcript_folder, "Transcript", transcript_structure=True)

            # Combine all chunks
            all_chunks = faq_chunks + stress_chunks + transcript_chunks

            if all_chunks:
                embeddings = create_embeddings()
                vectorstore = create_vectorstore(all_chunks, embeddings)
                return {"message": "Knowledge base created successfully"}
            else:
                return {"error": "No valid text found"}

        except Exception as e:
            return {"error": str(e)}

class LoadKnowledgeBaseAPI(Resource):
    def post(self):
        """Loads the knowledge base (vectorstore) from the persist directory."""
        global vectorstore, llm
        try:
            vectorstore = load_vectorstore()
            # llm = initialize_llm(use_cuda=app.config.get('USE_CUDA', False))
            print("Knowledge base loaded successfully")
            return {"message": "Knowledge base loaded successfully"}

        except Exception as e:
            # print(f"Error loading knowledge base: {e}")
            return jsonify({"error": "Something Happended"}), 500


class QueryChatbotAPI(Resource):
    def post(self):
        """Handles user queries and returns AI-generated responses."""
        global vectorstore, llm
        try:
            data = request.get_json()
            print("Received data:", data)

            query = data.get("query")
            print("Extracted query:", query)

            if not query:
                return {"error": "Query is required"}

            # Convert query to lower case
            query = query.lower()

               # **Determine whether to use context**
            context = None
            if vectorstore:
                results = vectorstore.similarity_search(query, k=6)
                context = "\n".join([doc.page_content for doc in results]) if results else None
            else:
                print("Knowledge base not initialized. Proceeding without context.")

            # **Query the LLM**
            answer = query_gemini(query, context)

            if not answer:
                return {"error": "Failed to generate a response."}

            return {"answer": answer}

        except KeyError as e:
            print(f"KeyError: {str(e)}")
            return {"error": f"Missing key: {str(e)}"}

        except AttributeError as e:
            print(f"AttributeError: {str(e)}")
            return {"error": "Attribute missing in processing"}

        except Exception as e:
            print(f"Unexpected error: {str(e)}")
            return {"error": "Something happened"}

        
class QueryCodeChatbotAPI(Resource):
    def post(self):
        """Queries the chatbot."""
        global vectorstore, llm
        try:
            data = request.get_json()
            query = data.get('query')

            if not query:
                return jsonify({"error": "Query is required"}), 400

            if vectorstore:
                # Perform similarity search to retrieve relevant context
                results = vectorstore.similarity_search(query, k=4)
                context = "\n".join([doc.page_content for doc in results])
                answer = query_gemini_code(llm, query, context)
                return jsonify({"answer": answer}), 200
            else:
                return jsonify({"error": "Knowledge base not initialized. Call /create_knowledge_base or /load_knowledge_base first."}), 500
        except Exception as e:
            print(f"Error querying chatbot: {e}")
            return jsonify({"error": str(e)}), 500

def initialize_routes(api):
    """Initialize all routes"""
    api.add_resource(UserProfileAPI, '/api/profile')
    api.add_resource(InstructorProfileAPI, '/api/profile/instructor')

    api.add_resource(StudentProfileAPI, '/api/profile/student')
    api.add_resource(LectureListAPI, '/api/lectures/<int:course_id>')
    api.add_resource(LectureDetailAPI, '/api/lectures/<int:course_id>/<int:lecture_id>') 
    # Chatbot Routes
    api.add_resource(CreateKnowledgeBaseAPI, '/api/chatbot/create_knowledge_base')
    api.add_resource(LoadKnowledgeBaseAPI, '/api/chatbot/load_knowledge_base')
    api.add_resource(QueryChatbotAPI, '/api/chatbot/query')
    api.add_resource(QueryCodeChatbotAPI, '/api/chatbot/query_code')
    api.add_resource(CourseAssignmentsAPI, '/api/course/<int:course_id>/assignments')
    api.add_resource(AssignmentSubmissionAPI, '/api/assignment/<int:assignment_id>')

