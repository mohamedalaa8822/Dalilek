from app import app
from models import db, Property
from data import MOCK_PROPERTIES

def migrate():
    with app.app_context():
        # Clear existing properties to avoid duplicates if rerun
        Property.query.delete()
        
        for prop_data in MOCK_PROPERTIES:
            new_prop = Property(
                title=prop_data['title'],
                price=prop_data['price'],
                location=f"{prop_data['location'][0]}, {prop_data['location'][1]}", # Store as string or separate lat/lng
                listing_type=prop_data['listing_type'],
                image_url=prop_data['imageUrl'],
                description=prop_data['description'],
                lat=prop_data['location'][0],
                lng=prop_data['location'][1]
            )
            # You might want to assign an owner_id here if needed
            db.session.add(new_prop)
        
        db.session.commit()
        print(f"Successfully migrated {len(MOCK_PROPERTIES)} properties.")

if __name__ == '__main__':
    migrate()
