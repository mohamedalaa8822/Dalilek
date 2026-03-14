import os
import sys

# Add current directory to path
sys.path.append(os.getcwd())

from app import app, db
from models import User, Property, PropertyImage

def test_multi_image():
    with app.app_context():
        # Ensure we have an admin user
        admin = User.query.filter_by(email='admin@example.com').first()
        if not admin:
            print("Admin user not found, creating...")
            admin = User(full_name='Admin User', email='admin@example.com', role='admin')
            admin.set_password('admin123')
            db.session.add(admin)
            db.session.commit()

        # Submit a property with multiple images
        title = "Multi Image Test Property"
        image_urls = [
            "https://images.unsplash.com/photo-1580587771525-78b9dba3b914",
            "https://images.unsplash.com/photo-1518780664697-55e3ad937233",
            "https://images.unsplash.com/photo-1500382017468-9049fed747ef"
        ]

        new_prop = Property(
            title=title,
            price="1,000,000 EGP",
            location="30.0444, 31.2357",
            listing_type="buy",
            owner_id=admin.id,
            image_url=image_urls[0],
            status="pending" # Keep pending for admin verification
        )
        db.session.add(new_prop)
        db.session.flush()

        for url in image_urls:
            new_img = PropertyImage(property_id=new_prop.id, image_url=url)
            db.session.add(new_img)
        
        db.session.commit()
        print(f"Created property '{title}' with {len(image_urls)} images.")

        # Verify retrieval
        prop = Property.query.filter_by(title=title).first()
        data = prop.to_dict()
        
        print(f"Retrieved images: {data['images']}")
        
        assert len(data['images']) == 3
        assert data['images'][0] == image_urls[0]
        assert data['images'][1] == image_urls[1]
        assert data['images'][2] == image_urls[2]
        
        print("Verification SUCCESSFUL!")

if __name__ == "__main__":
    try:
        test_multi_image()
    except Exception as e:
        print(f"Verification FAILED: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
