"""Shows a player's recent ranked games, as Drachbot recorded them, on the ranked loading screen and
on profiles. ProLeak tells which players the game shows. Their statistics are fetched here, and
overlay.js draws them in the game's own views."""
import time

from proleak import log, on, tasks, ui

from . import stats

FRESH = 5 * 60          # seconds an answer is kept
# The queues the game itself treats as unranked on its loading screen.
UNRANKED = ("Classic", "ClassicNoob", "ClassicSortaNoob", "Pve")

overlay = ui.script("overlay.js")
shown = {}              # where a box is, a loading screen slot or a profile's player id -> player name
answers = {}            # player name -> (time, box)
loading = set()         # player names being fetched


@on("loading.player_shown")
def loading_player(ev):
    if ev.queue in UNRANKED or ev.name.endswith(" Bot"):
        shown.pop(ev.slot, None)
        overlay.send("clear", ev.slot)
    else:
        show(ev.slot, ev.name)


@on("profile.shown")
def profile_opened(ev):
    show(ev.player_id, ev.name)


@on("profile.hidden")
def profile_closed(ev):
    shown.pop(ev.player_id, None)


def show(place, name):
    shown[place] = name
    asked, box = answers.get(name, (0, None))
    if box is None or time.monotonic() - asked >= FRESH:
        box = {"state": "loading"}
        if name not in loading:
            loading.add(name)
            tasks.run_in_thread(fetch, name)
    draw(place, box)


def draw(place, box):
    overlay.send("box", {"place": place, **box})


def fetch(name):
    """Runs on a worker thread."""
    try:
        box = stats.fetch(name)
    except stats.ERRORS as error:
        log.warning(f"Drachbot request failed: {error}")
        box = {"state": "failed"}
    tasks.call_soon_main(fetched, name, box)


def fetched(name, box):
    loading.discard(name)
    if box["state"] != "failed":
        answers[name] = (time.monotonic(), box)
    for place, player in shown.items():
        if player == name:
            draw(place, box)


@ui.on_js("unsupported")
def unsupported(data):
    log.error("this version of the game has no Scouting box to draw Drachbot's statistics in")


@ui.on_js("error")
def script_error(message):
    log.error(f"overlay.js stopped: {message}")
