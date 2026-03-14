import os
import sys

# Add current directory to path
sys.path.append(os.getcwd())

from app import app, db
from models import User, Property, PropertyImage

def seed():
    with app.app_context():
        print("Dropping all tables...")
        db.drop_all()
        print("Creating all tables...")
        db.create_all()

        # Add Admin User
        print("Adding admin user...")
        admin = User(full_name='Admin User', email='admin@example.com', role='admin')
        admin.set_password('admin123')
        db.session.add(admin)
        db.session.commit() # Commit to get admin ID

        # Sample Properties with Multiple Images
        samples = [
            {
                'title': 'Luxury Villa in New Cairo',
                'price': '12,500,000 EGP',
                'location': '30.0444, 31.2357',
                'listing_type': 'buy',
                'images': [
                    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800',
                    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=800',
                    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=800'
                ],
                'description': 'A stunning 5-bedroom villa with a private pool and spacious garden. Located in the heart of New Cairo, this property offers ultimate privacy and modern architecture.',
                'lat': 30.0444, 'lng': 31.2357,
                'area': '450 sqm', 'bedrooms': 5, 'bathrooms': 4
            },
            {
                'title': 'Modern Apartment in Zamalek',
                'price': '45,000 EGP / Month',
                'location': '30.0626, 31.2497',
                'listing_type': 'rent',
                'images': [
                    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800',
                    'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=80&w=800',
                    'https://images.unsplash.com/photo-1515263487990-61b07816b324?auto=format&fit=crop&q=80&w=800'
                ],
                'description': 'Elegant 3-bedroom apartment with a Nile view. Fully furnished with high-end appliances and 24/7 security. Perfect for expats and families.',
                'lat': 30.0626, 'lng': 31.2497,
                'area': '180 sqm', 'bedrooms': 3, 'bathrooms': 2
            },
            {
                'title': 'Stylish Studio in Heliopolis',
                'price': '25,000 EGP / Month',
                'location': '30.0911, 31.3236',
                'listing_type': 'rent',
                'images': [
                    'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80&w=800',
                    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800'
                ],
                'description': 'Newly renovated studio apartment in a historic building. High ceilings, parquet floors, and plenty of natural light. Ideal for young professionals.',
                'lat': 30.0911, 'lng': 31.3236,
                'area': '65 sqm', 'bedrooms': 1, 'bathrooms': 1
            },
            {
                'title': 'Penthouse with Pyramid View',
                'price': '6,500,000 EGP',
                'location': '29.9723, 31.1308',
                'listing_type': 'buy',
                'images': [
                    'https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&q=80&w=800',
                    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=800'
                ],
                'description': 'Breathtaking views of the Great Pyramids of Giza from your private roof terrace. This unique penthouse offers luxury living in a legendary location.',
                'lat': 29.9723, 'lng': 31.1308,
                'area': '220 sqm', 'bedrooms': 2, 'bathrooms': 2
            }
        ]

        print("Seeding properties...")
        for s in samples:
            p = Property(
                title=s['title'],
                price=s['price'],
                location=s['location'],
                listing_type=s['listing_type'],
                description=s['description'],
                lat=s['lat'],
                lng=s['lng'],
                area=s['area'],
                bedrooms=s['bedrooms'],
                bathrooms=s['bathrooms'],
                image_url=s['images'][0],
                owner_id=admin.id,
                status='approved',
                contact_email=admin.email
            )
            db.session.add(p)
            db.session.flush() # Get ID for images

            for img_url in s['images']:
                pi = PropertyImage(property_id=p.id, image_url=img_url)
                db.session.add(pi)

        db.session.commit()
        print("Database reset and seeded successfully!")

if __name__ == '__main__':
    seed()
