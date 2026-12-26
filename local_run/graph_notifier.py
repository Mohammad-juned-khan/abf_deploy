"""Local stand-in for sam_uat/graph_notifier.py: logs alerts instead of sending Teams/Outlook messages."""
from logger import get_logger


class GraphNotifier:
    def __init__(self):
        self.logger = get_logger("graph", folder="logs")

    def __getattr__(self, name):
        def skip(*args, **kwargs):
            self.logger.info(f"[local, not sent] {name}")
        return skip
