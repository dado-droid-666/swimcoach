"""Warmup/cooldown lines must add up to the meters shown in the header.

Uso: python -m pytest tests/test_warmup_cooldown.py -v
"""
import re
from datetime import date

from backend.schemas import Level
from backend.services.swim_generator import (
    build_cooldown,
    build_warmup,
    generate_swim_session,
    load_drills,
    pick_cooldown_drill,
    pick_drills,
)

PHASES = ["Base", "Build", "Peak", "Taper", "Race"]


def _line_meters(line: str) -> int:
    m = re.search(r"= (\d+) m$", line) or re.match(r"^(\d+) m ", line)
    assert m, f"no meters in line: {line!r}"
    return int(m.group(1))


def _picked(phase: str, session_number: int):
    blocks = pick_drills(load_drills(), phase, session_number)
    return [d for b in ("breath_control", "kick", "technique") for d in blocks.get(b, [])]


def test_warmup_lines_sum_to_target():
    for phase in PHASES:
        for session_number in range(4):
            for target in range(25, 1501, 25):
                w = build_warmup(_picked(phase, session_number), target)
                total = sum(_line_meters(l) for l in w["drills"])
                assert total == target, (phase, session_number, target, w["drills"])


def test_warmup_lines_show_reps_and_distance():
    w = build_warmup(_picked("Base", 0), 700)
    assert w["drills"], w
    for line in w["drills"]:
        assert re.match(r"^\d+x\d+ m .+ = \d+ m$", line) or re.match(r"^\d+ m easy freestyle = \d+ m$", line), line


def test_warmup_has_legend_for_every_drill():
    w = build_warmup(_picked("Base", 0), 700)
    assert len(w["legend"]) == len(w["drills"]), w
    for item in w["legend"]:
        assert ":" in item and len(item.split(":", 1)[1].strip()) > 10, item


def test_pick_drills_skips_time_only_drills():
    for phase in PHASES:
        for n in range(6):
            for block in pick_drills(load_drills(), phase, n).values():
                for d in block:
                    assert int(d["dist"]) > 0, d["name"]


def test_cooldown_lines_sum_to_target():
    drill = load_drills()["technique"][0]
    for target in range(25, 1001, 25):
        c = build_cooldown(target, drill)
        assert sum(_line_meters(l) for l in c["lines"]) == target, c


def test_cooldown_drill_is_assigned_not_chosen():
    for phase in PHASES:
        for n in range(4):
            c = build_cooldown(300, pick_cooldown_drill(load_drills(), phase, n))
            assert not any("choice" in l.lower() for l in c["lines"]), c
            assert any("catch-up" in l.lower() or "drag" in l.lower() or "single-arm" in l.lower()
                       or "fist" in l.lower() or "6-1-6" in l or "scull" in l.lower()
                       for l in c["lines"]), c
            assert len(c["legend"]) == len(c["lines"]), c


def test_cooldown_250_is_150_easy_plus_drill():
    drill = {"name": "Catch-up", "dist": 50, "desc": "Long body line."}
    c = build_cooldown(250, drill)
    assert c["lines"] == ["150 m very easy freestyle = 150 m", "2x50 m Catch-up = 100 m"], c["lines"]


def test_session_header_matches_blocks():
    phase = {"name": "Base", "intensity_distribution": {}}
    for volume in (1500, 2550, 3000, 4000):
        for n in range(3):
            s = generate_swim_session(
                session_date=date(2026, 1, 5), week_relative=-5, phase=phase,
                daily_volume=volume, available_equipment=["metronome"],
                preferred_strokes=["freestyle"], level=Level.INTERMEDIATE,
                ftp_pace=95, event_category="pool_mid", session_duration_min=90,
                session_number=n, total_sessions_in_week=4,
            )
            warm = sum(_line_meters(l) for l in s["warmup"]["drills"])
            cool = sum(_line_meters(l) for l in s["cooldown"]["lines"])
            assert warm == s["warmup"]["meters"] == warm
            assert cool == s["cooldown"]["meters"] == cool
            assert s["total_meters"] == s["warmup"]["meters"] + sum(
                st.get("meters", 0) for st in s["main_set"]) + s["cooldown"]["meters"]
