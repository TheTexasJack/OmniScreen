#!/usr/bin/env python3
"""Cut the host takes for BOOTY OR BUST! into one mp3 per spoken line, and measure the clips.

Usage:  python3 tools/booty-audio.py <folder holding the three takes>   cut the lines again, then measure
        python3 tools/booty-audio.py                                    measure the clips already in the repo

The takes are one long recording per host (hoshino-take1.mp3, deez-take1.mp3, maybelle-take1.mp3).  They are
kept outside this repo.  This tool cuts each line out at the quiet gaps, evens out the loudness between the
three voices, and writes assets/audio/booty/<line>.mp3.

It then measures every clip and writes js/booty-voice.js: each clip's length, and how loud the voice is
20 times a second on a scale of 0 to 3.  The show opens and shuts the talking host's mouth by that.

Needs ffmpeg on the path.  Nothing else.

Each row: line name, take, start and end of the speech in the take (seconds), and a volume change in dB.
The volume changes bring the everyday lines of all three hosts to about the same loudness.  Shouts stay
louder and the two deadpan lines stay quieter, the way they were performed.
"""
import array
import json
import os
import re
import subprocess
import sys

LINES = [
    # Hoshino, the MC
    ('h1-welcome',   'hoshino',  0.00,  3.85,  0.0),
    ('h2-event',     'hoshino',  5.37,  8.95,  0.5),
    ('h3-ohno',      'hoshino', 10.51, 12.04,  0.0),
    ('h4-bust',      'hoshino', 13.63, 14.83,  0.0),
    ('h5-madeit',    'hoshino', 16.37, 18.47,  0.0),
    ('h6-where',     'hoshino', 19.88, 21.85,  6.5),   # a sigh, then a mutter
    ('h7-next',      'hoshino', 23.33, 26.77,  0.0),
    # D33ZNu75
    ('d1-noidea',    'deez',     0.00,  4.98,  2.5),
    ('d2-rules',     'deez',     6.54, 10.55,  0.0),
    ('d3-fine',      'deez',    11.92, 15.89,  1.5),
    ('d4-letsgo',    'deez',    17.20, 21.77,  0.0),
    ('d5-subscribe', 'deez',    23.05, 26.76,  0.5),
    # Miss Maybelle
    ('m1-deal',      'maybelle',  0.00,  6.26, 4.5),
    ('m2-pete',      'maybelle',  7.23, 13.15, 4.5),
    ('m3-seethere',  'maybelle', 14.39, 21.83, 6.5),
    ('m4-boot',      'maybelle', 22.87, 28.38, 7.5),
    ('m5-yonder',    'maybelle', 29.47, 30.74, 8.0),   # deadpan
    ('m6-texas',     'maybelle', 31.64, 36.91, 4.0),   # angry and peaky: the limiter holds more of this one back
]
LEAD, TAIL = 0.03, 0.10      # seconds kept before and after the speech
LIMIT = 0.891                # loudest peak allowed (1 dB under full scale)
RATE = 20                    # mouth readings per second
STEPS = (0.1, 0.3, 0.6)      # a reading is 1, 2 or 3 when the voice passes this share of the clip's loud level

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'audio', 'booty')


def run(args):
    return subprocess.run(args, capture_output=True, text=True)


def cut(src):
    os.makedirs(OUT, exist_ok=True)
    for name, take, start, end, gain in LINES:
        take_file = os.path.join(src, take + '-take1.mp3')
        if not os.path.isfile(take_file):
            sys.exit('missing take: ' + take_file)
        a, b = max(0.0, start - LEAD), end + TAIL
        length = b - a
        chain = ('atrim=start=%.3f:end=%.3f,asetpts=PTS-STARTPTS,volume=%sdB,'
                 'alimiter=limit=%s:attack=5:release=80:level=false:latency=true,'
                 'afade=t=in:d=0.01,afade=t=out:st=%.3f:d=0.04' % (a, b, gain, LIMIT, length - 0.04))
        out = os.path.join(OUT, name + '.mp3')
        r = run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', take_file,
                 '-af', chain, '-map_metadata', '-1', '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '128k', out])
        if r.returncode:
            sys.exit('ffmpeg failed on %s: %s' % (name, r.stderr))


def mouth(path):
    """How loud the voice is, RATE times a second, as a string of digits 0 to 3."""
    raw = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'],
                         capture_output=True).stdout
    pcm = array.array('h'); pcm.frombytes(raw[:len(raw) // 2 * 2])
    if sys.byteorder == 'big':
        pcm.byteswap()
    win = 8000 // RATE
    rms = [(sum(v * v for v in pcm[i:i + win]) / win) ** 0.5 for i in range(0, len(pcm) - win + 1, win)]
    loud = sorted(rms)[int(len(rms) * 0.9)] or 1   # the clip's loud level: louder than nine readings in ten
    return ''.join(str(sum(v >= loud * step for step in STEPS)) for v in rms)


def measure():
    voice = {}
    print('line           length  loudness   peak')
    for name, take, start, end, gain in LINES:
        out = os.path.join(OUT, name + '.mp3')
        if not os.path.isfile(out):
            sys.exit('missing clip: ' + out)
        m = run(['ffmpeg', '-hide_banner', '-nostats', '-i', out, '-af', 'volumedetect,ebur128', '-f', 'null', '-']).stderr
        dur = float(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).stdout)
        loud = re.findall(r'I:\s+([-0-9.]+) LUFS', m)[-1]
        peak = re.search(r'max_volume: ([-0-9.]+)', m).group(1)
        print('%-13s %6.2f s  %6s LUFS  %5s dB' % (name, dur, loud, peak))
        voice[name] = {'seconds': round(dur, 2), 'mouth': mouth(out)}
    body = json.dumps(voice, indent=1)
    with open(os.path.join(ROOT, 'js', 'booty-voice.js'), 'w') as f:
        f.write('/* BOOTY OR BUST! host lines, measured: how long each clip in assets/audio/booty/ runs, and how loud the voice is\n'
                '   %d times a second (0 = quiet, 3 = loud).  The show opens and shuts the talking host\'s mouth by it.\n'
                '   Made by tools/booty-audio.py.  Run the tool again after changing a clip: edits made here are lost. */\n'
                '(function (root) {\n  \'use strict\';\n  var OMS = root.OMS = root.OMS || {};\n'
                '  OMS.BOOTY_VOICE = { rate: %d, clips: %s };\n'
                '})(typeof window !== \'undefined\' ? window : globalThis);\n' % (RATE, RATE, body.replace('\n', '\n  ')))
    print('wrote js/booty-voice.js')


def main():
    if len(sys.argv) > 2:
        sys.exit(__doc__)
    if len(sys.argv) == 2:
        cut(sys.argv[1])
    measure()


if __name__ == '__main__':
    main()
