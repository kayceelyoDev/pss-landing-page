"""Cuts the silent background loops in public/scenes from the clean film recordings of the game.

A loop is made of pieces of one clip that dissolve into each other. The first piece starts on the still picture the
page shows first, and the last piece ends just before it. So the picture never jumps, neither when the film appears
nor when it repeats.

Run:  python scripts/make-loops.py [scene ...]     Needs ffmpeg and the clips in pss/tmp_video/clips.
"""
import os
import subprocess
import sys

CLIPS = os.environ.get("PSS_CLIPS", "C:/projects/pss/tmp_video/clips")
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "scenes")

# The same colour grades as the films the stills were taken from.
EPISODE = "eq=contrast=1.05:saturation=1.10:gamma=1.03,vignette=angle=PI/10"
TRAILER = ("eq=contrast=1.06:saturation=1.10:gamma=0.98,"
           "colorbalance=rs=-0.02:bs=0.03:rh=0.03:bh=-0.02,vignette=angle=PI/5")
CROP = "crop=1920:796:0:142"  # the films' wide picture, without the black bars

SCENES = {
    #           clip                pieces (from, to), seconds                dissolve  quality  grade
    "sunset":  ("docking/24_away",  [(1.4, 10.9), (0.0, 1.4)], 1.2, 27, EPISODE),
    # Without the lightning at 1.3 s: the page makes its own, from the still. Lifted, so the ship can be seen, and
    # 1.5 times slower, so she rolls heavily and the loop repeats less often. Times here are after slowing.
    "storm":   ("s16_storm_night",  [(3.6, 7.4), (2.7, 3.6)], 0.6, 28,
                "setpts=1.5*PTS,minterpolate=fps=30:mi_mode=blend,eq=gamma=1.3," + TRAILER),
    # A dissolve would show two ferries, so here the fog closes in (`through`, its colour) and clears again.
    "fog":     ("s17_fog",          [(3.45, 8.9), (0.0, 3.45)], 1.5, 25,
                "setpts=1.5*PTS,minterpolate=fps=30:mi_mode=blend," + TRAILER, "0x868c8c"),
    # The film zooms in on this shot; the still was taken at 106%.
    "bridge":  ("docking/04_bridge", [(4.2, 5.95), (0.0, 4.2)], 1.0, 22, "scale=2036:-2,crop=1920:796," + EPISODE),
    "mooring": ("docking/13_eye",   [(1.0, 4.95), (0.0, 1.0)], 0.4, 26, EPISODE),
}

WIDTHS = {"wide": 1600, "phone": 1120}


def loop_graph(pieces, dissolve, grade, through=None):
    count = len(pieces)
    parts = [f"[0:v]fps=30,{CROP},{grade},split={count}" + "".join(f"[in{i}]" for i in range(count))]
    for i, (begin, end) in enumerate(pieces):
        parts.append(f"[in{i}]trim={begin}:{end},setpts=PTS-STARTPTS,settb=1/30[piece{i}]")
    if through:
        length = pieces[0][1] - pieces[0][0]
        parts.append(f"[piece0]fade=out:st={length - dissolve:.3f}:d={dissolve}:color={through}[out]")
        parts.append(f"[piece1]fade=in:st=0:d={dissolve}:color={through}[back]")
        return ";".join(parts) + ";[out][back]concat=n=2:v=1,"
    last, length = "piece0", pieces[0][1] - pieces[0][0]
    for i, (begin, end) in enumerate(pieces[1:], 1):
        parts.append(f"[{last}][piece{i}]xfade=duration={dissolve}:offset={length - dissolve:.3f}[joined{i}]")
        last, length = f"joined{i}", length + end - begin - dissolve
    return ";".join(parts) + f";[{last}]"


def main():
    os.makedirs(OUT, exist_ok=True)
    for name in sys.argv[1:] or SCENES:
        clip, pieces, dissolve, crf, grade, *through = SCENES[name]
        for size, width in WIDTHS.items():
            target = os.path.join(OUT, f"{name}-{size}.mp4")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{CLIPS}/{clip}.mov", "-filter_complex",
                            f"{loop_graph(pieces, dissolve, grade, *through)}scale={width}:-2:flags=lanczos[v]", "-map", "[v]", "-an",
                            "-c:v", "libx264", "-preset", "slow", "-crf", str(crf), "-pix_fmt", "yuv420p",
                            "-movflags", "+faststart", target], check=True)
            print(f"{os.path.basename(target)}  {os.path.getsize(target) / 1e6:.2f} MB")


main()
