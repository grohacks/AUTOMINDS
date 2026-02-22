
import requests
import datetime
import logging
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.date import DateTrigger

# Configure Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# NTFY Configuration
NTFY_TOPIC = "learnathon_alert_system" 
NTFY_URL = f"https://ntfy.sh/{NTFY_TOPIC}"

# Use BackgroundScheduler - simpler and more robust for this use case
scheduler = BackgroundScheduler()

def start_scheduler():
    if not scheduler.running:
        scheduler.start()
        logger.info("⏰ BackgroundScheduler Started!")

import subprocess
import sys
import os

def _send_ntfy_alert(message: str, priority: int = 3, tags: str = ""):
    """Sends a push notification via external script to avoid async/thread issues"""
    try:
        # Get path to the script
        script_path = os.path.join(os.path.dirname(__file__), "send_alert_script.py")
        
        # Run as subprocess using the same python interpreter
        subprocess.Popen(
            [sys.executable, script_path, message, str(priority), tags],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL
        )
        logger.info(f"[NTFY] Triggered alert subprocess: {message}")
    except Exception as e:
        logger.error(f"[NTFY] Failed to spawn alert subprocess: {e}")

def schedule_reminder(task: str, delay_minutes: int):
    """Schedules a new reminder"""
    start_scheduler()
    
    # Use timezone-aware local time
    run_date = datetime.datetime.now().astimezone() + datetime.timedelta(minutes=delay_minutes)
    
    logger.info(f"[SCHEDULER] Scheduling '{task}' for {run_date} (Local Time)")

    # Add job to scheduler
    job = scheduler.add_job(
        _send_ntfy_alert, 
        DateTrigger(run_date=run_date),
        args=[f"[TIMER] Time is up: {task}", 5, "alarm_clock"],
        id=f"reminder_{int(datetime.datetime.now().timestamp())}",
        replace_existing=True,
        misfire_grace_time=300
    )
    
    return {
        "status": "success", 
        "message": f"Reminder set for {task} in {delay_minutes} minutes.",
        "job_id": job.id,
        "run_time": run_date.strftime("%H:%M:%S")
    }

def send_instant_alert(type: str, location: str):
    """Triggers an immediate high-priority alarm"""
    if type == "EMERGENCY":
        msg = f"[EMERGENCY] AT {location}! IMMEDIATE ASSISTANCE REQUIRED."
        priority = 5
        tags = "rotating_light,skull"
    elif type == "WATER":
        msg = f"[WATER] Patient in {location} requests water."
        priority = 3
        tags = "droplet"
    elif type == "PAIN":
        msg = f"[PAIN] Patient in {location} reports PAIN."
        priority = 4
        tags = "pill"
    elif type == "RESTROOM":
        msg = f"[RESTROOM] Patient in {location} needs assistance."
        priority = 4
        tags = "toilet"
    else:
        msg = f"[INFO] Alert from {location}: {type}"
        priority = 3
        tags = "information_source"

    _send_ntfy_alert(msg, priority=priority, tags=tags)
    return {"status": "success", "message": "Alert sent to nurse station."}

def get_jobs():
    """Returns list of pending jobs with details"""
    jobs = []
    for job in scheduler.get_jobs():
        # parse task from args if possible
        task_name = "Unknown Task"
        if job.args and len(job.args) > 0:
            msg = job.args[0]
            if "[TIMER] Time is up: " in msg:
                task_name = msg.replace("[TIMER] Time is up: ", "")
            else:
                task_name = msg

        jobs.append({
            "id": job.id,
            "task": task_name,
            "time": job.next_run_time.strftime("%I:%M %p"), # 12-hour format
            "status": "Scheduled"
        })
    return jobs
