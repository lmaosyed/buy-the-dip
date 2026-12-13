from app.database import SessionLocal
from app.services.scoring import update_all_scores

if __name__ == "__main__":
    print("Starting score update...")
    db = SessionLocal()
    try:
        update_all_scores(db)
        print("Score update completed.")
    except Exception as e:
        print(f"Error updating scores: {e}")
    finally:
        db.close()
