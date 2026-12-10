"""Whisper word-timestamp worker for the bundle cutter (docs/audio.md "Whisper rescue").

Reads a jobs JSON ([{id, wav}]), prints one JSON line per job: {id, ok, words: [{w, s, e, p}], ms} (seconds, word
probability), or {id, ok: false, error}. The model is loaded once. Local only: faster-whisper on the CPU (int8); the
model downloads once from Hugging Face into --models-dir. Install: python -m pip install faster-whisper
"""
from __future__ import annotations

import argparse
import json
import sys
import time
from pathlib import Path


def load16k(path):
    """Mono float32 at 16 kHz, read with soundfile (the packs are 24 kHz PCM16). Not via faster-whisper's own decoder:
    PyAV 19 breaks it ("unexpected keyword argument 'metadata_errors'")."""
    import numpy as np
    import soundfile as sf

    x, sr = sf.read(str(path), dtype="float32", always_2d=True)
    x = x.mean(axis=1)
    if sr == 16000:
        return x
    if sr > 16000:
        # windowed-sinc low-pass under the new Nyquist, then linear interpolation onto the 16 kHz grid
        fc = 7600 / sr
        n = np.arange(-48, 49)
        h = np.sinc(2 * fc * n) * np.hamming(len(n))
        x = np.convolve(x, h / h.sum(), mode="same").astype("float32")
    t = np.arange(0, len(x) / sr, 1 / 16000)
    return np.interp(t, np.arange(len(x)) / sr, x).astype("float32")


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--jobs", required=True, help="JSON array: [{id, wav}]")
    p.add_argument("--model", default="small.en")
    p.add_argument("--models-dir", default=None, help="where the model is downloaded / cached")
    p.add_argument("--threads", type=int, default=0, help="CPU threads (0 = library default)")
    p.add_argument("--beam", type=int, default=5)
    args = p.parse_args()

    jobs = json.loads(Path(args.jobs).read_text(encoding="utf-8"))
    if not isinstance(jobs, list):
        print("jobs must be a JSON array", file=sys.stderr)
        return 1

    from faster_whisper import WhisperModel

    model = WhisperModel(
        args.model,
        device="cpu",
        compute_type="int8",
        cpu_threads=args.threads,
        download_root=args.models_dir,
    )

    for job in jobs:
        t0 = time.perf_counter()
        try:
            segments, _info = model.transcribe(
                load16k(job["wav"]),
                language="en",
                beam_size=args.beam,
                word_timestamps=True,
                # never lean on the text before: a line misheard must not be carried into the next
                condition_on_previous_text=False,
                vad_filter=False,
            )
            words = []
            for seg in segments:
                for w in seg.words or []:
                    words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "p": round(w.probability, 3)})
            row = {"id": job["id"], "ok": True, "words": words, "ms": round((time.perf_counter() - t0) * 1000)}
        except Exception as e:  # noqa: BLE001 - one bad file must not stop the rest
            row = {"id": job["id"], "ok": False, "error": str(e)}
        print(json.dumps(row, ensure_ascii=False), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
