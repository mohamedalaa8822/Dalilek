import os
from flask import Flask, render_template, request, redirect, url_for, session, jsonify, flash, abort
from flask_login import LoginManager, login_user, logout_user, login_required, current_user
from werkzeug.utils import secure_filename
from dotenv import load_dotenv
from models import db, User, Property, PropertyImage, SavedSearch, SearchAlert
from data import MOCK_PROPERTIES
# Lazy load chatbot to avoid hanging on import in some environments
# from chatbot import RealEstateChatbot

load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv('SECRET_KEY', 'super-secret-key')
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///realestate.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['UPLOAD_FOLDER'] = os.getenv('UPLOAD_FOLDER', 'static/uploads')
app.config['MAX_CONTENT_LENGTH'] = int(os.getenv('MAX_CONTENT_LENGTH', 16 * 1024 * 1024))

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

db.init_app(app)
login_manager = LoginManager()
login_manager.login_view = 'login'
login_manager.init_app(app)

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

@app.route('/')
def home_view():
    db_properties = Property.query.filter_by(status='approved').all()
    if not db_properties:
        properties = MOCK_PROPERTIES
        # Get unique cities from mock properties for consistency if DB is empty
        cities = list(set(p['city'] for p in MOCK_PROPERTIES if 'city' in p))
    else:
        properties = [p.to_dict() for p in db_properties]
        # Get unique cities from approved properties in DB
        cities = [r[0] for r in db.session.query(Property.city).filter_by(status='approved').distinct().all()]
    
    # City branding mapping
    city_branding = {
        'New Cairo': {'icon': 'building-2', 'color': 'blue'},
        '6th of October': {'icon': 'warehouse', 'color': 'indigo'},
        'New Administrative Capital': {'icon': 'landmark', 'color': 'cyan'},
        'Mostakbal City': {'icon': 'city', 'color': 'emerald'},
        'Ain Sokhna': {'icon': 'waves', 'color': 'yellow'},
        'North Coast': {'icon': 'umbrella', 'color': 'blue'},
        'El Gouna': {'icon': 'home', 'color': 'rose'},
        'New Heliopolis': {'icon': 'layout', 'color': 'purple'},
        'Nasr City': {'icon': 'building', 'color': 'slate'},
        'El Shorouk': {'icon': 'tree-pine', 'color': 'green'},
        'Badr': {'icon': 'factory', 'color': 'orange'}
    }

    if current_user.is_authenticated:
        saved_ids = {p.id for p in current_user.saved_list}
    else:
        saved_ids = set()

    # Add is_saved to each property
    for p in properties:
        p['is_saved'] = p.get('id') in saved_ids

    return render_template('home.html', properties=properties, cities=cities, city_branding=city_branding)

@app.route('/map')
def map_view():
    query = request.args.get('q', '').strip().lower()
    listing_type = request.args.get('type', '').strip().lower()
    city = request.args.get('city', '').strip()
    tags_filter = request.args.getlist('tags') # Get list of tags from query params

    # Base query for approved properties
    property_query = Property.query.filter_by(status='approved')

    # Apply filters if present
    if query:
        # Arabic to English mapping for cities
        arabic_city_map = {
            'القاهرة': 'Cairo',
            'قاهره': 'Cairo',
            'القاهرة الجديدة': 'New Cairo',
            'قاهره جديده': 'New Cairo',
            'التجمع': 'New Cairo',
            'تجمع': 'New Cairo',
            'أكتوبر': '6th of October',
            'اكتوبر': '6th of October',
            'السادس من أكتوبر': '6th of October',
            'العاصمة الإدارية': 'New Administrative Capital',
            'العاصمة الادارية': 'New Administrative Capital',
            'المستقبل': 'Mostakbal City',
            'مستقبل': 'Mostakbal City',
            'السخنة': 'Ain Sokhna',
            'سخنه': 'Ain Sokhna',
            'العين السخنة': 'Ain Sokhna',
            'الساحل': 'North Coast',
            'ساحل': 'North Coast',
            'الساحل الشمالي': 'North Coast',
            'الجونة': 'El Gouna',
            'جونه': 'El Gouna',
            'هليوبوليس الجديدة': 'New Heliopolis',
            'هليوبوليس جديده': 'New Heliopolis',
            'مدينة نصر': 'Nasr City',
            'مدينه نصر': 'Nasr City',
            'الشروق': 'El Shorouk',
            'شروق': 'El Shorouk',
            'بدر': 'Badr'
        }
        
        tokens = query.split()
        for token in tokens:
            english_equivalent = None
            # Check for exact or partial Arabic city matches
            for ar, en in arabic_city_map.items():
                if ar in token or token in ar:
                    english_equivalent = en
                    break
            
            if english_equivalent:
                property_query = property_query.filter(
                    (Property.title.ilike(f'%{token}%')) | 
                    (Property.description.ilike(f'%{token}%')) | 
                    (Property.city.ilike(f'%{token}%')) |
                    (Property.city.ilike(f'%{english_equivalent}%'))
                )
            else:
                property_query = property_query.filter(
                    (Property.title.ilike(f'%{token}%')) | 
                    (Property.description.ilike(f'%{token}%')) | 
                    (Property.city.ilike(f'%{token}%'))
                )
        
    db_properties = property_query.all()
    
    # Client-side filtering for tags if they are in JSON
    if tags_filter:
        db_properties = [p for p in db_properties if p.tags and all(tag in (p.tags or []) for tag in tags_filter)]
    
    cities = [r[0] for r in db.session.query(Property.city).filter_by(status='approved').distinct().all()]
    
    if not db_properties and not (query or listing_type or city):
        properties = MOCK_PROPERTIES
        cities = list(set(p['city'] for p in MOCK_PROPERTIES if 'city' in p))
    else:
        properties = [p.to_dict() for p in db_properties]

    if current_user.is_authenticated:
        saved_ids = {p.id for p in current_user.saved_list}
    else:
        saved_ids = set()

    for p in properties:
        p['is_saved'] = p.get('id') in saved_ids

    return render_template('map.html', properties=properties, cities=cities)

@app.route('/about')
def about_view():
    return render_template('about.html')


@app.route('/property/<int:property_id>')
def property_detail(property_id):
    p = Property.query.get(property_id)
    if not p:
        # Check mock data if not in DB
        p_dict = next((item for item in MOCK_PROPERTIES if item.get('id') == property_id), None)
        if not p_dict:
            abort(404)
        property_data = p_dict
    else:
        property_data = p.to_dict()

    # Get some related properties (mock for now or same city)
    city = property_data.get('city')
    related_query = Property.query.filter(Property.id != property_id)
    if city:
        related_query = related_query.filter(Property.city == city)
    
    related = related_query.limit(3).all()
    if not related:
        related_data = [item for item in MOCK_PROPERTIES if item.get('id') != property_id]
        related_data = related_data[:3]
    else:
        related_data = [item.to_dict() for item in related]

    return render_template('property.html', property=property_data, related=related_data)

@app.route('/save_search', methods=['POST'])
@login_required
def save_search():
    import json
    data = request.get_json()
    filters = data.get('filters', {})
    name = data.get('name', 'Saved Search')
    
    new_search = SavedSearch(name=name, filters=filters, user_id=current_user.id)
    db.session.add(new_search)
    db.session.commit()
    
    # If alert is requested
    if data.get('enable_alert'):
        new_alert = SearchAlert(
            name=name,
            criteria=json.dumps(filters),
            frequency=data.get('frequency', 'daily'),
            user_id=current_user.id
        )
        db.session.add(new_alert)
        db.session.commit()
        
    return jsonify({'status': 'success', 'id': new_search.id})

@app.route('/delete_search/<int:search_id>', methods=['DELETE'])
@login_required
def delete_search(search_id):
    search = SavedSearch.query.get_or_404(search_id)
    if search.user_id != current_user.id:
        return jsonify({'status': 'error', 'message': 'Unauthorized'}), 403
    db.session.delete(search)
    db.session.commit()
    return jsonify({'status': 'success'})

@app.route('/delete_alert/<int:alert_id>', methods=['DELETE'])
@login_required
def delete_alert(alert_id):
    alert = SearchAlert.query.get_or_404(alert_id)
    if alert.user_id != current_user.id:
        return jsonify({'status': 'error', 'message': 'Unauthorized'}), 403
    db.session.delete(alert)
    db.session.commit()
    return jsonify({'status': 'success'})

@app.route('/toggle_save/<int:property_id>', methods=['POST'])
@login_required
def toggle_save(property_id):
    p = Property.query.get_or_404(property_id)
    if p in current_user.saved_list:
        current_user.saved_list.remove(p)
        action = 'removed'
    else:
        current_user.saved_list.append(p)
        action = 'added'
    db.session.commit()
    return jsonify({'status': 'success', 'action': action})

@app.route('/profile')
@login_required
def profile():
    # Fetch user data for the profile page
    my_listings = Property.query.filter_by(owner_id=current_user.id).all()
    saved_properties = current_user.saved_list
    saved_searches = current_user.saved_searches
    alerts = current_user.alerts
    
    import json
    for alert in alerts:
        if isinstance(alert.criteria, str):
            try:
                alert.criteria_dict = json.loads(alert.criteria)
            except:
                alert.criteria_dict = {}
        else:
            alert.criteria_dict = alert.criteria or {}

    # Stats for the header
    stats = {
        'saved_count': len(saved_properties),
        'searches_count': len(saved_searches),
        'listings_count': len(my_listings),
        'alerts_count': len(alerts)
    }
    
    return render_template('profile.html', 
                          user=current_user,
                          my_listings=my_listings,
                          saved_properties=saved_properties,
                          saved_searches=saved_searches,
                          alerts=alerts,
                          stats=stats)

@app.route('/my-listings')
@login_required
def my_listings():
    # Fetch all listings owned by the user
    listings = Property.query.filter_by(owner_id=current_user.id).order_by(Property.created_at.desc()).all()
    
    # Categorize and count
    approved = [p for p in listings if p.status == 'approved']
    pending = [p for p in listings if p.status == 'pending']
    rejected = [p for p in listings if p.status == 'rejected']
    
    stats = {
        'approved_count': len(approved),
        'pending_count': len(pending),
        'rejected_count': len(rejected),
        'total_count': len(listings)
    }
    
    return render_template('my_listings.html', 
                          listings=listings, 
                          stats=stats,
                          user=current_user)


@app.route('/login', methods=['GET', 'POST'])
def login():
    if current_user.is_authenticated:
        return redirect(url_for('home_view'))
        
    if request.method == 'POST':
        email = request.form.get('email')
        password = request.form.get('password')
        user = User.query.filter_by(email=email).first()
        
        if user and user.check_password(password):
            if user.role != 'admin' and user.verification_status != 'verified':
                if user.verification_status == 'pending':
                    flash('Your account is awaiting admin verification. Please wait for approval.')
                elif user.verification_status == 'rejected':
                    flash('Your identity verification was rejected. Please contact support.')
                else:
                    session['temp_verification_email'] = email
                    flash('Please complete your identity verification before signing in.')
                    return redirect(url_for('verify_identity'))
                return redirect(url_for('login'))
            
            login_user(user)
            next_page = request.args.get('next')
            if user.role == 'admin':
                return redirect(next_page or url_for('admin_dashboard'))
            return redirect(next_page or url_for('home_view'))
        else:
            flash('Invalid email or password')
            
    return render_template('auth.html')

@app.route('/signup', methods=['GET', 'POST'])
def signup():
    if request.method == 'POST':
        full_name = request.form.get('full_name')
        email = request.form.get('email')
        password = request.form.get('password')
        
        if User.query.filter_by(email=email).first():
            flash('Email already exists')
            return redirect(url_for('signup'))
            
        new_user = User(full_name=full_name, email=email)
        new_user.set_password(password)
        db.session.add(new_user)
        db.session.commit()
        
        session['temp_verification_email'] = email
        flash('Account created! Please verify your identity to continue.')
        return redirect(url_for('verify_identity'))
        
    return render_template('auth.html', signup=True)

@app.route('/admin')
@login_required
def admin_dashboard():
    if current_user.role != 'admin':
        return redirect(url_for('home_view'))
    
    # Stats
    total_users = User.query.count()
    total_listings = Property.query.filter_by(status='approved').count()
    pending_count = Property.query.filter_by(status='pending').count()
    
    # Users for management
    users = User.query.all()
    
    # Pending properties
    pending_properties = Property.query.filter_by(status='pending').order_by(Property.created_at.desc()).all()
    
    # Pending verifications
    pending_verifications = User.query.filter_by(verification_status='pending').order_by(User.verification_submitted_at.desc()).all()
    
    # Recent activity (last 10 approved/rejected)
    activities = Property.query.filter(Property.status.in_(['approved', 'rejected'])).order_by(Property.created_at.desc()).limit(10).all()
    
    return render_template('admin.html', 
                           user=current_user, 
                           pending_properties=pending_properties,
                           pending_verifications=pending_verifications,
                           total_users=total_users,
                           total_listings=total_listings,
                           pending_count=pending_count,
                           users=users,
                           activities=activities)

@app.route('/verify')
def verify_identity():
    # Allow if logged in (admin or already verified user) or if they just signed up/attempted login
    user = None
    if current_user.is_authenticated:
        user = current_user
    else:
        email = session.get('temp_verification_email')
        if email:
            user = User.query.filter_by(email=email).first()
    
    if not user:
        return redirect(url_for('login'))
        
    if user.verification_status == 'verified':
        return redirect(url_for('home_view'))
        
    return render_template('verify.html', user=user)

@app.route('/submit-verification', methods=['POST'])
def submit_verification():
    user = None
    if current_user.is_authenticated:
        user = current_user
    else:
        email = session.get('temp_verification_email')
        if email:
            user = User.query.filter_by(email=email).first()
            
    if not user or user.verification_status == 'verified':
        return redirect(url_for('home_view'))
    
    full_name_on_doc = request.form.get('full_name_on_doc')
    id_type = request.form.get('id_type')
    id_number = request.form.get('id_number')
    id_expiry = request.form.get('id_expiry')
    
    # Handle file uploads
    from datetime import datetime
    import time
    
    id_front = request.files.get('id_front')
    id_back = request.files.get('id_back')
    
    front_path = None
    back_path = None
    
    if id_front and allowed_file(id_front.filename):
        filename = secure_filename(f"front_{int(time.time())}_{id_front.filename}")
        front_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        id_front.save(front_path)
        front_path = f"/static/uploads/{filename}"
        
    if id_back and allowed_file(id_back.filename):
        filename = secure_filename(f"back_{int(time.time())}_{id_back.filename}")
        back_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        id_back.save(back_path)
        back_path = f"/static/uploads/{filename}"
        
    user.full_name_on_doc = full_name_on_doc
    user.id_type = id_type
    user.id_number = id_number
    user.id_expiry = id_expiry
    user.id_front_url = front_path
    user.id_back_url = back_path
    user.verification_status = 'pending'
    user.verification_submitted_at = datetime.utcnow()
    
    db.session.commit()
    
    # If they were submitting during signup, clear the temp email
    if not current_user.is_authenticated:
        session.pop('temp_verification_email', None)
        flash('Verification documents submitted! You can sign in once an admin approves your account.')
        return redirect(url_for('login'))
        
    flash('Verification documents submitted successfully! An admin will review them soon.')
    return redirect(url_for('verify_identity'))

@app.route('/submit-property', methods=['GET'])
@login_required
def submit_property_view():
    if current_user.role != 'admin' and current_user.verification_status != 'verified':
        flash('You must be verified to submit properties.')
        return redirect(url_for('verify_identity'))
    return render_template('submit_property.html', cities=[r[0] for r in db.session.query(Property.city).distinct().all()])

@app.route('/submit-property', methods=['POST'])
@login_required
def submit_property():
    if current_user.role != 'admin' and current_user.verification_status != 'verified':
        flash('You must be verified to submit properties.')
        return redirect(url_for('verify_identity'))
    
    title = request.form.get('title')
    price = request.form.get('price')
    location_str = request.form.get('location') # Expected "lat, lng"
    listing_type = request.form.get('listing_type')
    bedrooms = request.form.get('bedrooms')
    bathrooms = request.form.get('bathrooms')
    area = request.form.get('area')
    city = request.form.get('city')
    description = request.form.get('description')
    contact_email = request.form.get('contact_email') or current_user.email
    contact_phone = request.form.get('contact_phone')
    tags = request.form.getlist('tags') # Get multiple tags from checkboxes
    
    lat, lng = 0.0, 0.0
    if location_str:
        try:
            lat, lng = map(float, [x.strip() for x in location_str.split(',')])
        except ValueError:
            pass

    # Handle file uploads
    uploaded_files = request.files.getlist('images')
    image_paths = []
    
    for file in uploaded_files:
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            # Add timestamp to prevent name collisions
            import time
            filename = f"{int(time.time())}_{filename}"
            file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(file_path)
            # URL path for the web
            image_paths.append(f"/static/uploads/{filename}")

    new_property = Property(
        title=title,
        price=price,
        location=location_str,
        listing_type=listing_type,
        bedrooms=int(bedrooms) if bedrooms else None,
        bathrooms=int(bathrooms) if bathrooms else None,
        area=area,
        image_url=image_paths[0] if image_paths else None,
        description=description,
        contact_email=contact_email,
        contact_phone=contact_phone,
        city=city,
        lat=lat,
        lng=lng,
        owner_id=current_user.id,
        status='pending',
        tags=tags
    )
    
    db.session.add(new_property)
    db.session.flush() # Get the property ID

    for path in image_paths:
        new_image = PropertyImage(property_id=new_property.id, image_url=path)
        db.session.add(new_image)

    db.session.commit()
    flash('Property submitted successfully! Waiting for admin approval.')
    return redirect(url_for('my_listings'))


@app.route('/admin/approve/<int:property_id>', methods=['POST'])
@login_required
def approve_property(property_id):
    if current_user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    prop = Property.query.get_or_404(property_id)
    prop.status = 'approved'
    db.session.commit()
    flash(f'Property "{prop.title}" approved.')
    return redirect(url_for('admin_dashboard'))

@app.route('/admin/reject/<int:property_id>', methods=['POST'])
@login_required
def reject_property(property_id):
    if current_user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    prop = Property.query.get_or_404(property_id)
    prop.status = 'rejected'
    db.session.commit()
    flash(f'Property "{prop.title}" rejected.')
    return redirect(url_for('admin_dashboard'))

@app.route('/admin/verify-user/<int:user_id>/<string:action>', methods=['POST'])
@login_required
def verify_user_action(user_id, action):
    if current_user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    user_to_verify = User.query.get_or_404(user_id)
    if action == 'approve':
        user_to_verify.verification_status = 'verified'
        flash(f'User {user_to_verify.full_name} has been verified.')
    elif action == 'reject':
        user_to_verify.verification_status = 'rejected'
        flash(f'Verification for {user_to_verify.full_name} rejected.')
    elif action == 'request_info':
        # In a real app, this might send an email or notification
        flash(f'Requested more info from {user_to_verify.full_name}.')
        
    db.session.commit()
    return redirect(url_for('admin_dashboard'))

@app.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('login'))

@app.route('/chat', methods=['POST'])
def chat():
    user_message = request.json.get('message')
    chat_history = request.json.get('history', [])
    
    if not user_message:
        return jsonify({'error': 'No message provided'}), 400
        
    try:
        # Get latest properties for context
        db_properties = Property.query.filter_by(status='approved').all()
        if not db_properties:
            properties_data = MOCK_PROPERTIES
        else:
            properties_data = [p.to_dict() for p in db_properties]
            
        from chatbot import RealEstateChatbot
        bot = RealEstateChatbot(properties_data)
        response = bot.get_response(chat_history, user_message)
        return jsonify({'response': response})
    except Exception as e:
        print(f"Chat error: {e}")
        return jsonify({'error': str(e)}), 500

def init_db():
    # Initialize the database and create tables
    with app.app_context():
        db.create_all()
        
        # Simple migration logic to ensure new columns exist (for existing databases)
        try:
            from sqlalchemy import text
            with db.engine.connect() as conn:
                # Check Property table
                result = conn.execute(text("PRAGMA table_info(property)"))
                prop_columns = [row[1] for row in result]
                if 'contact_email' not in prop_columns:
                    conn.execute(text("ALTER TABLE property ADD COLUMN contact_email VARCHAR(120)"))
                if 'contact_phone' not in prop_columns:
                    conn.execute(text("ALTER TABLE property ADD COLUMN contact_phone VARCHAR(50)"))
                if 'city' not in prop_columns:
                    conn.execute(text("ALTER TABLE property ADD COLUMN city VARCHAR(100)"))
                if 'year_built' not in prop_columns:
                    conn.execute(text("ALTER TABLE property ADD COLUMN year_built INTEGER"))
                if 'tags' not in prop_columns:
                    conn.execute(text("ALTER TABLE property ADD COLUMN tags JSON"))
                
                # Check User table
                result = conn.execute(text("PRAGMA table_info(user)"))
                user_columns = [row[1] for row in result]
                if 'verification_status' not in user_columns:
                    conn.execute(text("ALTER TABLE user ADD COLUMN verification_status VARCHAR(20) DEFAULT 'unverified'"))
                if 'id_type' not in user_columns:
                    conn.execute(text("ALTER TABLE user ADD COLUMN id_type VARCHAR(50)"))
                if 'id_number' not in user_columns:
                    conn.execute(text("ALTER TABLE user ADD COLUMN id_number VARCHAR(50)"))
                if 'id_expiry' not in user_columns:
                    conn.execute(text("ALTER TABLE user ADD COLUMN id_expiry VARCHAR(50)"))
                if 'id_front_url' not in user_columns:
                    conn.execute(text("ALTER TABLE user ADD COLUMN id_front_url VARCHAR(500)"))
                if 'id_back_url' not in user_columns:
                    conn.execute(text("ALTER TABLE user ADD COLUMN id_back_url VARCHAR(500)"))
                if 'full_name_on_doc' not in user_columns:
                    conn.execute(text("ALTER TABLE user ADD COLUMN full_name_on_doc VARCHAR(100)"))
                if 'verification_submitted_at' not in user_columns:
                    conn.execute(text("ALTER TABLE user ADD COLUMN verification_submitted_at DATETIME"))
                
                conn.commit()
        except Exception as e:
            print(f"Migration notice: {e}")

        # Create an admin user if not exists
        if not User.query.filter_by(email='admin@example.com').first():
            admin = User(full_name='Admin User', email='admin@example.com', role='admin')
            admin.set_password('admin123')
            db.session.add(admin)
            db.session.commit()

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5000)
