from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.dialects.postgresql import JSON
from datetime import datetime 
db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'user'
    user_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    email = db.Column(db.Text, nullable=False)
    password = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.TIMESTAMP, nullable=False, default=db.func.current_timestamp())
    role = db.Column(db.String, nullable=False)
    
    profiles = db.relationship('Profile', backref='user', lazy=True)
    course_instructors = db.relationship('CourseInstructor', backref='user', lazy=True)
    ai_histories = db.relationship('AIHistory', backref='user', lazy=True)
    submissions = db.relationship('AssignmentSubmission', backref='user', lazy=True)


class Profile(db.Model):
    __tablename__ = 'profiles'
    profile_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.user_id'), nullable=False)
    name = db.Column(db.Text, nullable=False)
    dob = db.Column(db.Date, nullable=False)
    phone_no = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.TIMESTAMP, nullable=False, default=db.func.current_timestamp())

class CourseInstructor(db.Model):
    __tablename__ = 'course_instructor'
    instructor_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.user_id'), nullable=False)
    course_id = db.Column(db.Integer, db.ForeignKey('courses.course_id'), nullable=False, unique=True)
    created_at = db.Column(db.TIMESTAMP, nullable=False, default=db.func.current_timestamp())

    course = db.relationship('Course', back_populates='instructor', lazy=True)


class Announcement(db.Model):
    __tablename__ = 'announcements'
    announcement_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    course_id = db.Column(db.Integer, db.ForeignKey('courses.course_id'), nullable=False)
    title = db.Column(db.Text, nullable=False)
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.TIMESTAMP, nullable=False, default=db.func.current_timestamp())



class Assignment(db.Model):
    __tablename__ = 'assignments'
    assignment_id = db.Column(db.Integer, primary_key=True)
    course_id = db.Column(db.Integer, db.ForeignKey('courses.course_id'))
    week_id = db.Column(db.Integer, db.ForeignKey('weeks.week_id'))
    title = db.Column(db.String(255), nullable=False)
    max_score = db.Column(db.Integer, default=100)
    due_date = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)  
    questions = db.relationship('Question', backref='assignment', lazy=True)



class AssignmentSubmission(db.Model):
    __tablename__ = 'assignment_submissions'
    submission_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    assignment_id = db.Column(db.Integer, db.ForeignKey('assignments.assignment_id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.user_id'), nullable=False)
    submitted_at = db.Column(db.TIMESTAMP, nullable=False)
    answers = db.Column(JSON, nullable=False)  # Store submitted answers as JSON
    score = db.Column(db.Integer, nullable=True)

class Question(db.Model):
    __tablename__ = 'questions'
    question_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    assignment_id = db.Column(db.Integer, db.ForeignKey('assignments.assignment_id'), nullable=False)
    question_text = db.Column(db.Text, nullable=False)
    question_type = db.Column(db.String, nullable=False)
    options = db.Column(JSON, nullable=False)  
    correct_answers = db.Column(JSON, nullable=False)  




class Course(db.Model):
    __tablename__ = 'courses'
    course_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    course_name = db.Column(db.Text, nullable=False)
    course_description = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.TIMESTAMP, nullable=False, default=db.func.current_timestamp())
    announcements = db.relationship('Announcement', backref='course', lazy=True)
    assignments = db.relationship('Assignment', backref='course', lazy=True)
    lectures = db.relationship('Lecture', backref='course', lazy=True) 
    instructor = db.relationship('CourseInstructor', back_populates='course', uselist=False, lazy=True)
    
    # Correct relationships
    weeks = db.relationship('Week', backref='course', lazy=True)






class Week(db.Model):
    __tablename__ = 'weeks'
    week_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    week_number = db.Column(db.Integer, nullable=False)
    course_id = db.Column(db.Integer, db.ForeignKey('courses.course_id'), nullable=False)
    assignments = db.relationship('Assignment', backref='week', lazy=True)  
    lectures = db.relationship('Lecture', backref='week', lazy=True)

class Lecture(db.Model):
    __tablename__ = 'lectures'
    lecture_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    course_id = db.Column(db.Integer, db.ForeignKey('courses.course_id'), nullable=False)
    week_id = db.Column(db.Integer, db.ForeignKey('weeks.week_id'), nullable=False)
    lecture_title = db.Column(db.Text, nullable=False)
    lecture_uploaded_date = db.Column(db.Date, nullable=True)
    lecture_transcript = db.Column(db.Text, nullable=True)
    lecture_url = db.Column(db.String, nullable=False)


class GradedAssignment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    course_id = db.Column(db.Integer, db.ForeignKey('courses.course_id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    due_date = db.Column(db.Date, nullable=False)


class AIHistory(db.Model):
    __tablename__ = 'ai_history'
    chat_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.user_id'), nullable=False)
    instructor_id = db.Column(db.Integer, db.ForeignKey('course_instructor.instructor_id'), nullable=False)
    chat_description = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.TIMESTAMP, nullable=False)
