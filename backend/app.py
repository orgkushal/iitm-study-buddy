from flask import Flask, jsonify, request, session, redirect, url_for
from flask_cors import CORS
from flask_restful import Api
from models import db, User, Profile, Course, Week, Lecture, Assignment, Question, GradedAssignment
from routes import initialize_routes
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import check_password_hash, generate_password_hash
from datetime import timedelta, datetime

app = Flask(__name__)
api = Api(app)
CORS(app, resources={r"/*": {"origins": "*", "methods": ["GET", "POST", "PUT", "DELETE"]}})

# Configuration
app.config['JWT_SECRET_KEY'] = 'your-secret-key'  
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=1)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///soft_eng.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.secret_key = "soft_eng_project"

# Initialize extensions
db.init_app(app)
jwt = JWTManager(app)

# Initialize routes
initialize_routes(api)

# Dummy user credentials
def create_default_users():
    student = User.query.filter_by(email='student@ds.study.iitm.ac.in').first()
    instructor = User.query.filter_by(email='instructor@study.iitm.ac.in').first()

    if not student:
        student = User(
            email='student@ds.study.iitm.ac.in',
            password=generate_password_hash('student'),
            role='student',
            created_at=datetime.now()
        )
        db.session.add(student)

    if not instructor:
        instructor = User(
            email='instructor@study.iitm.ac.in',
            password=generate_password_hash('instructor'),
            role='instructor',
            created_at=datetime.now()
        )
        db.session.add(instructor)
    print('users',student)
    db.session.commit()


@app.route('/login', methods=['POST'])
def login():
    try:
        email = request.json.get('email', None)
        password = request.json.get('password', None)

        # Check if email and password were provided
        if not email or not password:
            return jsonify({"error": "Email and password are required"}), 400

        user = User.query.filter_by(email=email).first()
        
        # Check if user exists
        if not user:
            return jsonify({"error": "No account found with this email"}), 401
        
        # Check password
        if not check_password_hash(user.password, password):
            return jsonify({"error": "Incorrect password"}), 401

        # If everything is correct, create token and return
        access_token = create_access_token(identity=user.email)
        redirect_url = '/home' if user.role == 'student' else '/Coursemanagement'
        return jsonify({
            "access_token": access_token,
            "redirect": redirect_url,
            "role": user.role
        }), 200

    except Exception as e:
        return jsonify({"error": "An error occurred during login"}), 500

@app.route('/protected', methods=['GET'])
@jwt_required()
def protected():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    return jsonify(logged_in_as=user.email), 200



################# COURSE CONTENT AND EDIT COURSE CONTENT FUNCTIONALITY #####################

@app.route('/api/courses', methods=['GET'])
def get_courses():
    try:
        
        courses = Course.query.all()
        
        courses_data = []
        for course in courses:
            courses_data.append({
                'course_id': course.course_id,
                'course_name': course.course_name,
                'course_description': course.course_description,
                'created_at': course.created_at.isoformat()  
            })
        
        
        return jsonify(courses_data), 200
    
    except Exception as e:
       
        return jsonify({"error": str(e)}), 500


@app.route('/api/courses/<int:course_id>', methods=['GET'])
def get_course_content(course_id):
    course = Course.query.get(course_id)

    if course is None:
        return jsonify({"error": "Course not found"}), 404

    weeks = Week.query.filter_by(course_id=course_id).order_by(Week.week_number).all()

    week_data = []
    for week in weeks:
        print(f"Fetching lectures for course_id={course_id}, week_numer={week.week_id}")

        lectures = Lecture.query.filter_by(week_id=week.week_id, course_id=course_id).all()

        if 1:
            print(f"Lectures fetched for week {week.week_number}: ")
        else:
            print(f"No lectures found for week {week.week_number} and course {course_id}")

        lecture_data = [{"title": lecture.lecture_title, "lectureLink": lecture.lecture_url} for lecture in lectures]

        week_data.append({
            "weekNumber": week.week_number,
            "weekId":week.week_id,
            "lectures": lecture_data
        })

    return jsonify({
        "courseTitle": course.course_name,
        "weeks": week_data
    }), 200


@app.route('/api/courses/<int:course_id>/add_week', methods=['POST'])
def add_week(course_id):
    data = request.get_json()
    week_number = data.get('week_number')
    
    
    existing_week = Week.query.filter_by(course_id=course_id, week_number=week_number).first()
    if existing_week:
        return jsonify({"message": f"Week {week_number} already exists."}), 400
    
    
    if week_number:
        new_week = Week(week_number=week_number, course_id=course_id)
        db.session.add(new_week)
        db.session.commit()
        return jsonify({"message": "Week added successfully"}), 201
    else:
        return jsonify({"message": "Week number is required"}), 400


@app.route('/api/courses/<int:course_id>/weeks/<int:week_id>/add_lecture', methods=['POST'])
def add_lecture(course_id, week_id):
    data = request.get_json()
    lecture_title = data.get('lecture_title')
    lecture_url = data.get('lecture_url')  
    
    if not lecture_title or not lecture_url:
        return jsonify({"message": "Lecture title and URL are required"}), 400

    existing_lecture = Lecture.query.filter_by(course_id=course_id, week_id=week_id, lecture_title=lecture_title).first()
    
    if existing_lecture:
        return jsonify({"message": "Lecture already exists for this week in this course."}), 400

    new_lecture = Lecture(
        lecture_title=lecture_title,
        lecture_url=lecture_url,  
        lecture_transcript="",  
        week_id=week_id,
        course_id=course_id 
    )

    db.session.add(new_lecture)
    db.session.commit()

    return jsonify({
        "message": "Lecture added successfully", 
        "lecture": {
            "title": lecture_title,
            "lecture_url": lecture_url  
        }
    }), 201


####### Adding Graded Assignment ##############


@app.route('/api/courses/<int:course_id>/weeks/<int:week_number>/assignments', methods=['POST'])
def add_graded_assignment(course_id, week_number):
    try:
        # Find the week by course_id and week_number
        week = Week.query.filter_by(course_id=course_id, week_number=week_number).first()
        if not week:
            return jsonify({"error": "Week not found for the given course."}), 404
        
        # Parsing the assignment JSON data
        data = request.json
        assignment_title = data.get('title')
        max_score = data.get('max_score', 100)
        due_date = datetime.strptime(data.get('due_date'), '%Y-%m-%d') if data.get('due_date') else None
        questions_data = data.get('questions', [])
        
        app.logger.info(f"Parsed assignment data: title={assignment_title}, max_score={max_score}, due_date={due_date}")

        # Create a new Assignment linked to the week by its week_id
        new_assignment = Assignment(
            course_id=course_id,
            week_id=week.week_id,  
            title=assignment_title,
            due_date=due_date,
            max_score=max_score
        )
        db.session.add(new_assignment)
        db.session.flush()  # to save assign ID

        
        for question_data in questions_data:
            question_text = question_data.get('text')
            question_type = question_data.get('type')  
            options = question_data.get('options')
            correct_answers = question_data.get('correct_answers')

            
            new_question = Question(
                assignment_id=new_assignment.assignment_id,
                question_text=question_text,
                question_type=question_type,
                options=options,
                correct_answers=correct_answers
            )
            db.session.add(new_question)

        
        db.session.commit()
        app.logger.info("Assignment and questions successfully saved.")
        
        return jsonify({"message": "Assignment uploaded successfully!"}), 201

    except Exception as e:
        app.logger.error(f"Error adding assignment: {str(e)}")
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@app.route('/api/courses/<int:course_id>/weeks/<int:week_number>/assignments', methods=['GET'])
def get_assignments(course_id, week_number):
    try:
        # Find the week by course_id and week_number
        week = Week.query.filter_by(course_id=course_id, week_number=week_number).first()
        if not week:
            return jsonify({"error": "Week not found for the given course."}), 404
        
        
        assignments = Assignment.query.filter_by(week_id=week.week_id).all()
        
        
        assignments_data = []
        for assignment in assignments:
            assignment_info = {
                "assignment_id": assignment.assignment_id,
                "title": assignment.title,
                "max_score": assignment.max_score,
                "due_date": assignment.due_date.strftime('%Y-%m-%d') if assignment.due_date else None,
                "questions": []
            }

            
            for question in assignment.questions:
                assignment_info["questions"].append({
                    "question_id": question.question_id,
                    "text": question.question_text,
                    "type": question.question_type,
                    "options": question.options,
                    "correct_answers": question.correct_answers
                })

            assignments_data.append(assignment_info)

        return jsonify({"assignments": assignments_data}), 200

    except Exception as e:
        app.logger.error(f"Error fetching assignments: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/courses/<int:course_id>/weeks', methods=['GET'])
def get_weeks(course_id):
    try:
        
        weeks = Week.query.filter_by(course_id=course_id).all()
        
        if not weeks:
            return jsonify({"error": "No weeks found for this course."}), 404

        weeks_data = [{"week_id": week.week_id, "week_number": week.week_number} for week in weeks]

        return jsonify({"weeks": weeks_data}), 200

    except Exception as e:
        app.logger.error(f"Error fetching weeks: {str(e)}")
        return jsonify({"error": str(e)}), 500



def add_course():

    existing_software_engineering = Course.query.filter_by(course_name="Software Engineering").first()

    if existing_software_engineering:
        print(f"Course '{existing_software_engineering.course_name}' already exists.")
    else:
      
        new_software_engineering = Course(
            course_name="Software Engineering",
            course_description="Software",
            created_at=datetime.now()
        )
        db.session.add(new_software_engineering)
        print(f"Added course: {new_software_engineering.course_name}")


    existing_software_testing = Course.query.filter_by(course_name="Software Testing").first()

    if existing_software_testing:
        print(f"Course '{existing_software_testing.course_name}' already exists.")
    else:
    
        software_testing = Course(
            course_name="Software Testing",
            course_description="Introduction to Software Testing",
            created_at=datetime.now()
        )
        db.session.add(software_testing)
        print(f"Added course: {software_testing.course_name}")

    
    db.session.commit()


### added assignment due date 
@app.route('/api/weeks/<int:course_id>', methods=['GET'])
def get_weeks_deadline(course_id):
    now = datetime.utcnow()

    # Query for pending weeks (with due dates)
    pending_weeks = (
        db.session.query(Week.week_number, Assignment.due_date)
        .join(Assignment)
        .filter(Week.course_id == course_id, Assignment.due_date >= now)
        .distinct()
        .all()
    )

    # Query for completed weeks (with due dates)
    completed_weeks = (
        db.session.query(Week.week_number, Assignment.due_date)
        .join(Assignment)
        .filter(Week.course_id == course_id, Assignment.due_date < now)
        .distinct()
        .all()
    )

    return jsonify({
        "pending_weeks": [{"week_number": week[0], "due_date": week[1].strftime('%Y-%m-%d')} for week in pending_weeks],
        "completed_weeks": [{"week_number": week[0], "due_date": week[1].strftime('%Y-%m-%d')} for week in completed_weeks]
    })




if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        create_default_users()
        add_course()
    app.run(debug=True)




