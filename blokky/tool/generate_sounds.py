"""O'yin ovozlarini yaratadi (sintez, tashqi fayl kerak emas).

Ishlatish:  python3 tool/generate_sounds.py
Natija:     assets/sounds/*.wav
"""
import math
import os
import random
import struct
import wave

RATE = 22050
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sounds')
random.seed(7)


def tone(freq, dur, vol=0.5, decay=8.0, harmonics=(1.0, 0.3, 0.1)):
    n = int(RATE * dur)
    out = []
    for i in range(n):
        t = i / RATE
        env = math.exp(-decay * t) * min(1.0, i / (RATE * 0.004))  # tez kirish, sekin so'nish
        s = sum(a * math.sin(2 * math.pi * freq * (k + 1) * t) for k, a in enumerate(harmonics))
        out.append(vol * env * s / sum(harmonics))
    return out


def noise(dur, vol=0.5, decay=10.0, smooth=0.0):
    n = int(RATE * dur)
    out, prev = [], 0.0
    for i in range(n):
        t = i / RATE
        x = random.uniform(-1, 1)
        prev = smooth * prev + (1 - smooth) * x  # oddiy past chastotali filtr
        out.append(vol * math.exp(-decay * t) * prev)
    return out


def mix(*tracks):
    n = max(len(t) for t in tracks)
    return [sum(t[i] for t in tracks if i < len(t)) for i in range(n)]


def seq(*parts, gap=0.0):
    out = []
    for p in parts:
        out += p + [0.0] * int(RATE * gap)
    return out


def note(name):
    names = {'C': -9, 'D': -7, 'E': -5, 'F': -4, 'G': -2, 'A': 0, 'B': 2}
    semis = names[name[0]] + (int(name[-1]) - 4) * 12
    return 440.0 * 2 ** (semis / 12)


def save(name, samples):
    peak = max(1e-9, max(abs(s) for s in samples))
    scale = min(1.0, 0.9 / peak)
    with wave.open(os.path.join(OUT, name), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(b''.join(struct.pack('<h', int(s * scale * 32767)) for s in samples))


os.makedirs(OUT, exist_ok=True)

# Shakl qo'yilganda: yumshoq "tak"
save('place.wav', mix(tone(330, 0.09, 0.6, 45, (1, 0.5, 0.2)), noise(0.03, 0.15, 120, 0.6)))

# Qator tozalanganda: ko'tariluvchi uch nota
save('clear.wav', seq(*(tone(note(n), 0.16, 0.5, 14) for n in ('C5', 'E5', 'G5'))))

# Combo: balandroq va uzunroq
save('combo.wav', seq(*(tone(note(n), 0.14, 0.5, 13) for n in ('E5', 'G5', 'C6')),
                      tone(note('E6'), 0.35, 0.5, 6)))

# Bomba: past "bum"
save('bomb.wav', mix(tone(70, 0.5, 0.8, 7, (1, 0.4)), noise(0.4, 0.6, 9, 0.85)))

# O'yin tugadi: pastga tushuvchi notalar
save('gameover.wav', seq(*(tone(note(n), 0.22, 0.5, 7) for n in ('G4', 'E4', 'C4')),
                         tone(note('C3'), 0.5, 0.4, 4)))

# Bonus olinganda: tanga ovozi
save('bonus.wav', seq(tone(note('B5'), 0.08, 0.45, 10), tone(note('E6'), 0.4, 0.45, 6)))

# Tugma bosilganda
save('tap.wav', tone(880, 0.05, 0.35, 60, (1, 0.2)))

print('OK:', sorted(os.listdir(OUT)))
