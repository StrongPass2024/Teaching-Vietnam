
"""Generate the Vietnamese recordings shipped with the lessons."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import subprocess
import wave

from piper_tts import PiperVoice


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path, help="Path to the Vietnamese Piper ONNX model")
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    items = subprocess.check_output(
        ["node", "--input-type=module", "-e",
         "import {audioItems} from './src/lessons.js'; console.log(JSON.stringify(audioItems()))"],
        cwd=root, encoding="utf-8",
    )
    folder = root / "public" / "lesson-audio"
    folder.mkdir(exist_ok=True)
    voice = PiperVoice.load(str(args.model))
    manifest = {}
    for text in json.loads(items):
        wav = io.BytesIO()
        with wave.open(wav, "wb") as stream:
            voice.synthesize_wav(text, stream)
        mp3 = subprocess.run(
            [args.ffmpeg, "-loglevel", "error", "-i", "pipe:0", "-codec:a", "libmp3lame",
             "-b:a", "64k", "-f", "mp3", "pipe:1"],
            input=wav.getvalue(), stdout=subprocess.PIPE, check=True,
        ).stdout
        name = hashlib.sha256(mp3).hexdigest()[:20] + ".mp3"
        (folder / name).write_bytes(mp3)
        manifest[text] = "lesson-audio/" + name
    (folder / "index.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"Bundled {len(manifest)} recordings")


if __name__ == "__main__":
    main()
