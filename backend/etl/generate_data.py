"""
Generates a realistic 250-row helpdesk ticket CSV dataset.
Run: python etl/generate_data.py
"""
import csv
import random
from datetime import datetime, timedelta
from pathlib import Path

# ── Seed for reproducibility ──────────────────────────────────────────────────
random.seed(42)

# ── Reference data ─────────────────────────────────────────────────────────────
FIRST_NAMES = [
    "Aarav","Aditi","Aiden","Aisha","Alex","Alicia","Amir","Amy","Ananya","Andrew",
    "Angela","Anjali","Arjun","Ashley","Benjamin","Bina","Carlos","Carmen","Chloe",
    "Daniel","David","Deepa","Diana","Dylan","Elena","Emily","Emma","Ethan","Eva",
    "Farhan","Grace","Hannah","Haruto","Isabella","James","Jasmine","Jay","Jennifer",
    "Jessica","John","Jonathan","Jordan","Joseph","Joshua","Julia","Karen","Kevin",
    "Kiran","Laura","Liam","Linda","Lisa","Luis","Manish","Maria","Mark","Matthew",
    "Maya","Michael","Michelle","Mike","Nadia","Nathan","Neha","Nicholas","Nicole",
    "Nina","Noah","Olivia","Omar","Patel","Patricia","Priya","Rachel","Rahul","Raj",
    "Rebecca","Robert","Ryan","Samantha","Samuel","Sara","Sarah","Siddharth","Sofia",
    "Sophia","Sreya","Stephanie","Thomas","Tyler","Uma","Vikram","William","Yuki","Zoe",
]

LAST_NAMES = [
    "Adams","Ahmed","Ali","Anderson","Brown","Carter","Chen","Clark","Cooper","Davis",
    "Diaz","Evans","Garcia","Gonzalez","Green","Hall","Harris","Hill","Jackson","Johnson",
    "Jones","Kim","Kumar","Lee","Lewis","Martin","Martinez","Miller","Mitchell","Moore",
    "Morgan","Nguyen","Patel","Perez","Phillips","Roberts","Robinson","Rodriguez","Scott",
    "Shah","Singh","Smith","Taylor","Thomas","Thompson","Turner","Walker","White","Williams","Wilson",
]

DEPARTMENTS = [
    "Engineering","Sales","Marketing","Finance","HR","Operations",
    "Customer Support","Legal","Product","Design","IT","Procurement",
]

CATEGORIES = [
    "VPN Issue","Password Reset","Software Installation","Laptop Issue",
    "Email Access","Network Connectivity","Hardware Request",
]

PRIORITIES = ["Low", "Medium", "High", "Critical"]
PRIORITY_WEIGHTS = [20, 40, 30, 10]

STATUSES = ["Open", "In Progress", "Resolved", "Closed"]
STATUS_WEIGHTS = [25, 20, 35, 20]

DESCRIPTIONS = {
    "VPN Issue": [
        "Unable to connect to VPN from home office. Getting authentication error.",
        "VPN disconnects every 30 minutes. Disrupting remote work sessions.",
        "VPN client not launching after Windows update. Error code 800.",
        "Cannot access internal resources through VPN. Connection times out.",
        "VPN is extremely slow, downloading at less than 1 Mbps.",
    ],
    "Password Reset": [
        "Locked out of my account after three failed login attempts.",
        "Password expired and self-service portal is not working.",
        "Forgot password and the reset email is not arriving.",
        "Two-factor authentication app is not generating codes.",
        "Active Directory account locked. Need urgent reset before client meeting.",
    ],
    "Software Installation": [
        "Need Microsoft Office 365 installed on new laptop.",
        "Requesting installation of Adobe Acrobat Pro for document workflows.",
        "Need Slack desktop client installed — currently using browser only.",
        "AutoCAD license expired. Please renew and reinstall.",
        "Visual Studio Code required for development tasks. Please install.",
    ],
    "Laptop Issue": [
        "Laptop screen flickering and causing eye strain. Needs hardware inspection.",
        "Battery drains in under 2 hours. Replacement required.",
        "Keyboard keys are sticking. Spilled coffee on it accidentally.",
        "Laptop randomly shuts down under load. Possible overheating.",
        "Touchpad not responding. External mouse is workaround but inconvenient.",
    ],
    "Email Access": [
        "Cannot send or receive emails since this morning. Outlook showing error.",
        "Emails being marked as spam by recipients. Need domain check.",
        "Inbox not syncing across devices. Phone shows emails, desktop does not.",
        "Shared mailbox access suddenly revoked. Need it restored.",
        "Email signature disappeared after recent Outlook update.",
    ],
    "Network Connectivity": [
        "No internet access at workstation. All other devices in the area are working.",
        "Intermittent Wi-Fi drops throughout the day in conference room B.",
        "Ethernet port at desk appears to be dead. Cannot get DHCP lease.",
        "Extremely slow internet speed — 2 Mbps instead of expected 100 Mbps.",
        "Cannot access internal intranet portal from office network.",
    ],
    "Hardware Request": [
        "Requesting a second monitor for improved productivity during design work.",
        "Current headset is broken. Need replacement for daily video calls.",
        "Requesting ergonomic keyboard and mouse for RSI management.",
        "Need a USB-C docking station for new MacBook.",
        "Requesting a portable webcam for client presentations.",
    ],
}

RESOLUTION_NOTES = {
    "VPN Issue": "Reinstalled VPN client and updated configuration. Tested and confirmed working.",
    "Password Reset": "Password reset completed via Active Directory. User notified via phone.",
    "Software Installation": "Software installed and license activated. User confirmed working.",
    "Laptop Issue": "Hardware repaired/replaced. Device returned to user.",
    "Email Access": "Email configuration corrected. Mailbox syncing normally.",
    "Network Connectivity": "Network port/switch reconfigured. Connectivity restored.",
    "Hardware Request": "Hardware procured and delivered to user's desk.",
}


def random_name():
    return f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}"


def random_date(start_days_ago=180, end_days_ago=0):
    start = datetime.now() - timedelta(days=start_days_ago)
    end = datetime.now() - timedelta(days=end_days_ago)
    delta = end - start
    return start + timedelta(seconds=random.randint(0, int(delta.total_seconds())))


def generate_tickets(n=250):
    tickets = []
    for i in range(1, n + 1):
        category = random.choice(CATEGORIES)
        priority = random.choices(PRIORITIES, weights=PRIORITY_WEIGHTS)[0]
        status = random.choices(STATUSES, weights=STATUS_WEIGHTS)[0]
        created_at = random_date(180, 0)

        # Resolved/Closed tickets have a resolved_at timestamp
        resolved_at = ""
        resolution_notes = ""
        if status in ("Resolved", "Closed"):
            # Resolution happens 1–72 hours after creation
            hours_to_resolve = random.randint(1, 72)
            resolved_at = (created_at + timedelta(hours=hours_to_resolve)).strftime("%Y-%m-%d %H:%M:%S")
            resolution_notes = RESOLUTION_NOTES[category]

        ticket_number = f"TKT-{created_at.strftime('%Y%m%d')}-{i:05d}"

        tickets.append({
            "ticket_number": ticket_number,
            "employee_name": random_name(),
            "department": random.choice(DEPARTMENTS),
            "issue_category": category,
            "description": random.choice(DESCRIPTIONS[category]),
            "priority": priority,
            "status": status,
            "resolution_notes": resolution_notes,
            "created_at": created_at.strftime("%Y-%m-%d %H:%M:%S"),
            "resolved_at": resolved_at,
        })
    return tickets


if __name__ == "__main__":
    out = Path(__file__).parent / "datasets" / "tickets_raw.csv"
    out.parent.mkdir(parents=True, exist_ok=True)

    tickets = generate_tickets(250)
    fieldnames = list(tickets[0].keys())

    with open(out, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(tickets)

    print(f"✅ Generated {len(tickets)} tickets → {out}")
