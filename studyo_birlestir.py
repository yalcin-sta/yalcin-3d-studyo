#!/usr/bin/env python3
"""
studyo_birlestir.py
Termux / Linux FFmpeg Yuksek Kalite Studyo Birlestirici

Galerideki bir konusma videosunu (konusmaci), web uygulamasindan indirilen
sanal studyo gorseli/videosu ile FFmpeg uzerinden; renk uyumu, sicak studyo
tonlamasi ve arka plan bokeh/derinlik bulaniklik efekti ekleyerek 1080p MP4
olarak birlestirir.

Kullanim ornekleri:
  python3 studyo_birlestir.py --speech konusma.mp4 --background studyo.jpg -o cikti.mp4
  python3 studyo_birlestir.py --speech konusma.mp4 --background studyo.mp4 \
      --chromakey 0x00FF00 --position right --scale 0.55 --warmth 0.2 --blur 18

Gereksinim: Termux'ta  `pkg install ffmpeg`  (veya sisteminizde ffmpeg kurulu olmali).
"""

import argparse
import shutil
import subprocess
import sys


def check_ffmpeg():
    if shutil.which("ffmpeg") is None:
        sys.exit("HATA: ffmpeg bulunamadi. Termux'ta `pkg install ffmpeg` ile kurun.")


def build_filter_graph(args):
    """
    0:v -> arka plan (stüdyo görseli/videosu)
    1:v -> konuşma videosu (ön plan / kişi)
    """
    pos_map = {
        "center": "(W-w)/2:(H-h)/2",
        "right": "W-w-40:(H-h)/2",
        "left": "40:(H-h)/2",
        "bottom-right": "W-w-40:H-h-40",
    }
    overlay_xy = pos_map.get(args.position, pos_map["center"])

    # Arka plan: 1080p'ye olcekle, bokeh/derinlik icin hafif blur, sicak ton + doygunluk
    bg_chain = (
        f"scale=1920:1080:force_original_aspect_ratio=increase,"
        f"crop=1920:1080,"
        f"boxblur={args.blur}:1,"
        f"eq=saturation=1.15:gamma_r={1 + args.warmth:.3f}:gamma_b={1 - args.warmth:.3f}"
        f"[bg]"
    )

    # On plan: istege bagli chromakey (yesil perde) ile seffaflastir, boyutlandir
    fg_filters = [f"scale=iw*{args.scale}:ih*{args.scale}"]
    if args.chromakey:
        fg_filters.append(f"chromakey={args.chromakey}:{args.chroma_similarity}:{args.chroma_blend}")
    fg_filters.append("format=yuva420p")
    fg_chain = f"{','.join(fg_filters)}[fg]"

    # Birlestirme + genel renk uyumu / kontrast
    overlay_chain = (
        f"[bg][fg]overlay={overlay_xy}:shortest=1,"
        f"eq=contrast=1.05:brightness=0.015:saturation=1.08[outv]"
    )

    graph = f"[0:v]{bg_chain};[1:v]{fg_chain};{overlay_chain}"
    return graph


def run(args):
    check_ffmpeg()
    graph = build_filter_graph(args)

    cmd = [
        "ffmpeg", "-y",
    ]

    # Arka plan statik gorselse loop ile video suresine uzat
    if args.background.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
        cmd += ["-loop", "1", "-i", args.background]
    else:
        cmd += ["-stream_loop", "-1", "-i", args.background]

    cmd += ["-i", args.speech]
    cmd += ["-filter_complex", graph, "-map", "[outv]"]

    # Ses: konusma videosundan al
    cmd += ["-map", "1:a?"]

    cmd += [
        "-c:v", "libx264",
        "-preset", args.preset,
        "-crf", str(args.crf),
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-shortest",
        args.output,
    ]

    print("Calistirilan komut:\n ", " ".join(cmd), "\n")
    subprocess.run(cmd, check=True)
    print(f"\nTamamlandi -> {args.output}")


def parse_args():
    p = argparse.ArgumentParser(description="Konusma videosu + sanal studyo gorselini FFmpeg ile birlestirir.")
    p.add_argument("--speech", "-s", required=True, help="Galerideki konusma videosu (mp4)")
    p.add_argument("--background", "-b", required=True, help="Studyo gorseli veya videosu (jpg/png/mp4)")
    p.add_argument("--output", "-o", default="studyo_cikti.mp4", help="Cikti dosya adi (varsayilan: studyo_cikti.mp4)")
    p.add_argument("--chromakey", default=None, help="Konusma videosunda yesil/mavi perde varsa renk (orn: 0x00FF00)")
    p.add_argument("--chroma-similarity", type=float, default=0.18, dest="chroma_similarity")
    p.add_argument("--chroma-blend", type=float, default=0.08, dest="chroma_blend")
    p.add_argument("--position", choices=["center", "right", "left", "bottom-right"], default="center",
                   help="Konusmacinin kare icindeki konumu")
    p.add_argument("--scale", type=float, default=0.62, help="Konusmacinin boyut orani (0-1)")
    p.add_argument("--blur", type=int, default=14, help="Arka plan bokeh/derinlik bulaniklik siddeti")
    p.add_argument("--warmth", type=float, default=0.12, help="Sicak ton miktari (0-0.4 arasi onerilir)")
    p.add_argument("--crf", type=int, default=18, help="Kalite (dusuk = daha iyi, varsayilan 18)")
    p.add_argument("--preset", default="medium", help="ffmpeg encode preset (ultrafast..veryslow)")
    return p.parse_args()


if __name__ == "__main__":
    run(parse_args())
