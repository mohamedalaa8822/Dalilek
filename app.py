import os
from flask import Flask, render_template, request, redirect, url_for, session, jsonify, flash
from flask_login import LoginManager, login_user, logout_user, login_required, current_user
from werkzeug.utils import secure_filename
from dotenv import load_dotenv
from models import db, User, Property, PropertyImage
from data import MOCK_PROPERTIES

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
def map_view():
    # Only show approved properties on the map
    db_properties = Property.query.filter_by(status='approved').all()
    if not db_properties:
        # If no approved properties in DB, use mock data but filter it for demonstration if needed
        # For now, let's just show all mock properties if DB is empty to keep UI populated
        properties = MOCK_PROPERTIES 
    else:
        properties = [p.to_dict() for p in db_properties]
    return render_template('map.html', properties=properties)

@app.route('/login', methods=['GET', 'POST'])
def login():
    if current_user.is_authenticated:
        return redirect(url_for('map_view'))
        
    if request.method == 'POST':
        email = request.form.get('email')
        password = request.form.get('password')
        user = User.query.filter_by(email=email).first()
        
        if user and user.check_password(password):
            login_user(user)
            next_page = request.args.get('next')
            if user.role == 'admin':
                return redirect(next_page or url_for('admin_dashboard'))
            return redirect(next_page or url_for('map_view'))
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
        
        login_user(new_user)
        return redirect(url_for('map_view'))
        
    return render_template('auth.html', signup=True)

@app.route('/admin')
@login_required
def admin_dashboard():
    if current_user.role != 'admin':
        return redirect(url_for('map_view'))
    
    # Stats
    total_users = User.query.count()
    total_listings = Property.query.filter_by(status='approved').count()
    pending_count = Property.query.filter_by(status='pending').count()
    
    # Users for management
    users = User.query.all()
    
    # Pending properties
    pending_properties = Property.query.filter_by(status='pending').order_by(Property.created_at.desc()).all()
    
    # Recent activity (last 10 approved/rejected)
    activities = Property.query.filter(Property.status.in_(['approved', 'rejected'])).order_by(Property.created_at.desc()).limit(10).all()
    
    return render_template('admin.html', 
                           user=current_user, 
                           pending_properties=pending_properties,
                           total_users=total_users,
                           total_listings=total_listings,
                           pending_count=pending_count,
                           users=users,
                           activities=activities)

@app.route('/submit-property', methods=['POST'])
@login_required
def submit_property():
    title = request.form.get('title')
    price = request.form.get('price')
    location_str = request.form.get('location') # Expected "lat, lng"
    listing_type = request.form.get('listing_type')
    bedrooms = request.form.get('bedrooms')
    bathrooms = request.form.get('bathrooms')
    area = request.form.get('area')
    description = request.form.get('description')
    contact_email = request.form.get('contact_email') or current_user.email
    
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
        lat=lat,
        lng=lng,
        owner_id=current_user.id,
        status='pending'
    )
    
    db.session.add(new_property)
    db.session.flush() # Get the property ID

    for path in image_paths:
        new_image = PropertyImage(property_id=new_property.id, image_url=path)
        db.session.add(new_image)

    db.session.commit()
    flash('Property submitted successfully! Waiting for admin approval.')
    return redirect(url_for('map_view'))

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

@app.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('login'))

# Initialize the database and create tables
with app.app_context():
    db.create_all()
    
    # Simple migration logic to ensure contact_email exists (for existing databases)
    try:
        from sqlalchemy import text
        # Use inspection or raw SQL to check for column
        with db.engine.connect() as conn:
            # SQLite specific check
            result = conn.execute(text("PRAGMA table_info(property)"))
            columns = [row[1] for row in result]
            if 'contact_email' not in columns:
                conn.execute(text("ALTER TABLE property ADD COLUMN contact_email VARCHAR(120)"))
                conn.commit()
    except Exception as e:
        print(f"Migration notice: {e}")

    # Ensure PropertyImage table exists
    try:
        from models import PropertyImage
        # In a real app we'd use Flask-Migrate, but here we can just create_all
        # or use raw SQL like above. create_all should handle it if not exists.
        db.create_all()
    except Exception as e:
        print(f"PropertyImage table creation notice: {e}")

    # Create an admin user if not exists
    if not User.query.filter_by(email='admin@example.com').first():
        admin = User(full_name='Admin User', email='admin@example.com', role='admin')
        admin.set_password('admin123')
        db.session.add(admin)
        db.session.commit()

if __name__ == '__main__':
    app.run(debug=True, port=5000)
