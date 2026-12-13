import time
from apscheduler.schedulers.background import BackgroundScheduler
from app.database import SessionLocal
from app.services.alerts import check_alerts
from scripts.fetch_daily_prices import fetch_daily_prices
from scripts.fetch_fii_dii import fetch_fii_dii_data
from scripts.fetch_news import fetch_all_news

def job_daily_prices():
    print("Starting daily price fetch job...")
    db = SessionLocal()
    try:
        fetch_daily_prices(db)
    finally:
        db.close()
    print("Daily price fetch job finished.")

def job_fii_dii():
    print("Starting FII/DII fetch job...")
    db = SessionLocal()
    try:
        fetch_fii_dii_data(db)
    finally:
        db.close()
    print("FII/DII fetch job finished.")

def job_news():
    print("Starting news fetch job...")
    db = SessionLocal()
    try:
        fetch_all_news(db)
    finally:
        db.close()
    print("News fetch job finished.")

def run_alert_checks():
    print("Running alert checks...")
    db = SessionLocal()
    try:
        check_alerts(db)
    except Exception as e:
        print(f"Error checking alerts: {e}")
    finally:
        db.close()

def start_scheduler():
    scheduler = BackgroundScheduler()

    # Schedule jobs
    # Real market close is 3:30 PM IST. We schedule for 4:30 PM IST (local time of user)
    # Cron trigger: hour=16, minute=30

    scheduler.add_job(job_daily_prices, 'cron', hour=16, minute=30)
    scheduler.add_job(job_fii_dii, 'cron', hour=17, minute=0)
    scheduler.add_job(job_news, 'interval', minutes=60) # Fetch news every hour

    # New Alert Check Job (Run every hour during market time, or just periodically)
    scheduler.add_job(run_alert_checks, 'interval', minutes=60)

    scheduler.start()
    print("Scheduler started...")

    try:
        while True:
            time.sleep(2)
    except (KeyboardInterrupt, SystemExit):
        scheduler.shutdown()

if __name__ == "__main__":
    start_scheduler()
