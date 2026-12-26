


# graph_notifier.py — 100% SECURE WITH .env
import os
import time
import requests
from msal import PublicClientApplication, SerializableTokenCache
from logger import get_logger
from dotenv import load_dotenv

# Load .env from project root
load_dotenv()

# === READ FROM .env ===
CLIENT_ID = os.getenv("GRAPH_CLIENT_ID")
TENANT_ID = os.getenv("GRAPH_TENANT_ID")
SERVICE_USER_EMAIL = os.getenv("GRAPH_SERVICE_USER_EMAIL")
TEAM_ID = os.getenv("GRAPH_TEAM_ID")
CHANNEL_ID = os.getenv("GRAPH_CHANNEL_ID")
OUTLOOK_GROUP_EMAIL = os.getenv("GRAPH_OUTLOOK_GROUP_EMAIL")

# Validate
if not all([CLIENT_ID, TENANT_ID, SERVICE_USER_EMAIL, TEAM_ID, CHANNEL_ID, OUTLOOK_GROUP_EMAIL]):
    raise RuntimeError("Missing Microsoft Graph credentials! Check your .env file")

AUTHORITY = f"https://login.microsoftonline.com/{TENANT_ID}"
SCOPE = ["https://graph.microsoft.com/.default"]
CACHE_FILE = "logs/graph_token_cache.bin"

# Rate limiting
from collections import deque
_recent_teams = deque()
_recent_emails = deque()
MAX_TEAMS_PER_10SEC = 16
MAX_EMAILS_PER_MIN = 20

class GraphNotifier:
    _instance = None
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance.logger = get_logger("graph", folder="notifications", max_mb=20)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if getattr(self, "_initialized", False):
            return
        self._initialized = True
        os.makedirs("logs", exist_ok=True)

        self.cache = SerializableTokenCache()
        if os.path.exists(CACHE_FILE):
            try:
                with open(CACHE_FILE, "r", encoding="utf-8") as f:
                    self.cache.deserialize(f.read())
            except: pass

        self.app = PublicClientApplication(CLIENT_ID, authority=AUTHORITY, token_cache=self.cache)
        self.access_token = None
        self._acquire_token()

    def _save_cache(self):
        try:
            with open(CACHE_FILE, "w", encoding="utf-8") as f:
                f.write(self.cache.serialize())
        except: pass

    def _acquire_token(self):
        accounts = self.app.get_accounts()
        if accounts:
            result = self.app.acquire_token_silent(SCOPE, account=accounts[0])
            if result and "access_token" in result:
                self.access_token = result["access_token"]
                self.logger.info("Graph token refreshed silently")
                return

        flow = self.app.initiate_device_flow(scopes=SCOPE)
        print("\n" + "="*80)
        print("MICROSOFT GRAPH AUTH REQUIRED (ONE-TIME ONLY)")
        print(flow["message"])
        print("="*80 + "\n")

        result = self.app.acquire_token_by_device_flow(flow)
        if "access_token" not in result:
            raise RuntimeError(f"Auth failed: {result.get('error_description')}")
        self.access_token = result["access_token"]
        self._save_cache()
        self.logger.info("New Graph token acquired & cached")

    def _rate_limit_teams(self):
        now = time.time()
        while _recent_teams and _recent_teams[0] < now - 10:
            _recent_teams.popleft()
        if len(_recent_teams) >= MAX_TEAMS_PER_10SEC:
            delay = 10 - (now - _recent_teams[0])
            self.logger.warning(f"Teams rate limit → sleeping {delay:.1f}s")
            time.sleep(delay)
        _recent_teams.append(time.time())

    def _rate_limit_email(self):
        now = time.time()
        while _recent_emails and _recent_emails[0] < now - 60:
            _recent_emails.popleft()
        if len(_recent_emails) >= MAX_EMAILS_PER_MIN:
            delay = 60 - (now - _recent_emails[0])
            self.logger.warning(f"Email rate limit → sleeping {delay:.1f}s")
            time.sleep(delay)
        _recent_emails.append(time.time())

    def _post(self, url, payload):
        headers = {"Authorization": f"Bearer {self.access_token}", "Content-Type": "application/json"}
        try:
            r = requests.post(url, json=payload, headers=headers, timeout=20)
            if r.status_code in (200, 201, 202):
                return True
            if r.status_code == 429:
                retry = int(r.headers.get("Retry-After", 10))
                self.logger.warning(f"429 → sleeping {retry}s")
                time.sleep(retry)
                return self._post(url, payload)
            if r.status_code == 401:
                self.logger.warning("Token expired → refreshing")
                self._acquire_token()
                headers["Authorization"] = f"Bearer {self.access_token}"
                r = requests.post(url, json=payload, headers=headers, timeout=20)
            if not r.ok:
                self.logger.error(f"Graph API failed {r.status_code}: {r.text[:300]}")
            return r.ok
        except Exception as e:
            self.logger.error(f"Request exception: {e}")
            return False

    def send_teams(self, text: str):
        self._rate_limit_teams()
        url = f"https://graph.microsoft.com/v1.0/teams/{TEAM_ID}/channels/{CHANNEL_ID}/messages"
        payload = {"body": {"contentType": "text", "content": text}}
        success = self._post(url, payload)
        self.logger.info(f"Teams → {'SENT' if success else 'FAILED'}: {text[:60]}")
        return success

    def send_email(self, subject: str, body: str):
        self._rate_limit_email()
        url = f"https://graph.microsoft.com/v1.0/users/{SERVICE_USER_EMAIL}/sendMail"
        payload = {
            "message": {
                "subject": subject,
                "body": {"contentType": "Text", "content": body},
                "toRecipients": [{"emailAddress": {"address": OUTLOOK_GROUP_EMAIL}}]
            },
            "saveToSentItems": True
        }
        success = self._post(url, payload)
        self.logger.info(f"Email → {'SENT' if success else 'FAILED'} to {OUTLOOK_GROUP_EMAIL}")
        return success

    def notify(self, level: str, message: str):
        clean_msg = message.replace("→", "->").replace("–", "-")
        full_msg = f"{level.upper()} | {clean_msg}"

        if level == "alert":
            self.send_teams(full_msg)
        elif level == "warning":
            self.send_teams(full_msg)
            self.send_email(
                subject=f"Warning: {clean_msg[:50]}",
                body=f"{clean_msg}\n\nTime: {time.strftime('%Y-%m-%d %H:%M:%S')}\nSystem: AI Defect Detection"
            )