"""Kokoro TTS worker: read jobs JSON, write one WAV per job. Model loaded once."""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import soundfile as sf
from kokoro_onnx import Kokoro


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--model", required=True)
    p.add_argument("--voices", required=True)
    p.add_argument("--jobs", required=True, help="JSON array: [{key,text,voice,wav}]")
    p.add_argument("--speed", type=float, default=1.05)
    p.add_argument("--lang", default="en-us")
    p.add_argument("--progress", type=Path, help="append one JSON line per clip")
    args = p.parse_args()

    jobs = json.loads(Path(args.jobs).read_text(encoding="utf-8"))
    if not isinstance(jobs, list):
        print("jobs must be a JSON array", file=sys.stderr)
        return 1

    kokoro = Kokoro(args.model, args.voices)
    known = set(kokoro.get_voices())
    prog = open(args.progress, "a", encoding="utf-8") if args.progress else None

    for i, job in enumerate(jobs, 1):
        key = job["key"]
        voice = job["voice"]
        wav = Path(job["wav"])
        text = job["text"]
        try:
            if voice not in known:
                raise ValueError(f"unknown kokoro voice {voice}")
            wav.parent.mkdir(parents=True, exist_ok=True)
            samples, sr = kokoro.create(text, voice=voice, speed=args.speed, lang=args.lang)
            sf.write(str(wav), samples, sr)
            row = {"key": key, "ok": True, "sr": sr, "n": i, "of": len(jobs)}
        except Exception as e:
            row = {"key": key, "ok": False, "error": str(e), "n": i, "of": len(jobs)}
        line = json.dumps(row, ensure_ascii=False)
        print(line, flush=True)
        if prog:
            prog.write(line + "\n")
            prog.flush()

    if prog:
        prog.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
