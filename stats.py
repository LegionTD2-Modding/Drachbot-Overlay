"""Drachbot's statistics for one player: the request, and the answer made ready to draw."""
import http.client
import json
import re
import urllib.parse
import urllib.request

URL = "https://stats.drachbot.site/api/drachbot_overlay/"
# The site rejects Python's default user agent.
HEADERS = {"User-Agent": "drachbot-overlay"}
TIMEOUT = 10            # seconds
LARGEST = 1 << 16       # bytes

ERRORS = (OSError, ValueError, http.client.HTTPException)


def fetch(name):
    """The player's box, as `box` returns it. Raises one of ERRORS when the site gives no valid answer."""
    request = urllib.request.Request(URL + urllib.parse.quote(name, safe=""), headers=HEADERS)
    with urllib.request.urlopen(request, timeout=TIMEOUT) as reply:
        return box(json.loads(reply.read(LARGEST)))


def box(answer):
    """What the box shows: its title, and the icons of its two lines with their counts."""
    if not isinstance(answer, dict):
        raise ValueError("unexpected answer")
    record = answer.get("WinLose")
    if answer.get("Error") or not isinstance(record, dict):
        return {"state": "missing"}
    games = answer.get("String")
    if not isinstance(games, str) or not games:
        games = "Recent games"
    elo = number(answer.get("EloChange"))
    return {
        "state": "ready",
        "title": f"{games} {number(record.get('Wins'))}W-{number(record.get('Losses'))}L ({'+' if elo > 0 else ''}{elo} Elo)",
        "playstyles": counts(answer.get("Masterminds")),
        "wave1": counts(answer.get("Wave1")),
    }


def counts(values):
    """[icon, count] pairs, the largest count first. Icons are file names, so anything else is left out."""
    if not isinstance(values, dict):
        return []
    pairs = [[icon, count] for icon, count in values.items()
             if re.fullmatch(r"\w+", icon, re.ASCII) and type(count) is int]
    return sorted(pairs, key=lambda pair: -pair[1])


def number(value):
    return value if type(value) is int else 0
