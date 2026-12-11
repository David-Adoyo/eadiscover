"""Original background music for the ads, synthesised from scratch (no samples, no third-party audio).
Usage: python3 music.py <mood> <seconds> <out.wav>   mood: safari | partners | celebrate
Afro-house inspired: four-on-the-floor kick, shakers, claps, warm bass or log drum, kalimba/marimba hooks, pads.
Opens on an impact hit (attention in the first second) and lands a final chord on the end card."""
import sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)

def env(n, a, d):
    t = np.arange(n) / SR
    e = np.exp(-t / d)
    if a > 0:
        k = int(a * SR); e[:k] *= np.linspace(0, 1, k)
    return e

def lp(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y

def lp_fast(x, cutoff):  # vectorised one-pole via FFT-free IIR approximation (repeated box filter)
    w = max(1, int(SR / cutoff / 2))
    k = np.ones(w) / w
    y = np.convolve(x, k, mode='same')
    return np.convolve(y, k, mode='same')

def hp_fast(x, cutoff): return x - lp_fast(x, cutoff)

def note(m): return 440.0 * 2 ** ((m - 69) / 12)

def kick(): n = int(0.45 * SR); t = np.arange(n) / SR; f = 45 + 95 * np.exp(-t / 0.035); ph = 2 * np.pi * np.cumsum(f) / SR; return np.sin(ph) * env(n, 0.001, 0.13) * 0.62
def clap():
    n = int(0.3 * SR); x = np.zeros(n); nz = rng.standard_normal(n)
    for o in (0, 0.011, 0.022): s = int(o * SR); x[s:] += nz[: n - s] * env(n - s, 0, 0.012 if o < 0.02 else 0.09)
    return hp_fast(x, 1400) * 0.2
def shaker(v=1.0): n = int(0.07 * SR); return hp_fast(rng.standard_normal(n), 5000) * env(n, 0.004, 0.018) * 0.22 * v
def hat(v=1.0): n = int(0.05 * SR); return hp_fast(rng.standard_normal(n), 8000) * env(n, 0, 0.012) * 0.25 * v
def logdrum(m):
    n = int(0.5 * SR); t = np.arange(n) / SR; f = note(m) * (1 + 0.6 * np.exp(-t / 0.02)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.tanh(2.2 * np.sin(ph)) * env(n, 0.002, 0.14) * 0.3
def bass(m, dur):
    n = int(dur * SR); t = np.arange(n) / SR; f = note(m)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    return x * env(n, 0.006, dur * 0.5) * 0.26
def pluck(m, kind='kalimba', v=1.0):
    n = int(1.4 * SR); t = np.arange(n) / SR; f = note(m)
    parts = {'kalimba': [(1, 1, 0.5), (5.4, 0.25, 0.06), (8.9, 0.12, 0.03)], 'marimba': [(1, 1, 0.35), (4, 0.35, 0.05), (9.9, 0.1, 0.02)], 'keys': [(1, 1, 0.8), (2, 0.4, 0.4), (3, 0.15, 0.2)]}[kind]
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) for r, a, d in parts)
    return x * env(n, 0.002, 2.0) * 0.5 * v
def pad(ms, dur):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in ms:
        for det in (-0.12, 0.0, 0.11):
            f = note(m + det); x += np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t + 0.5)
    a = min(int(0.5 * SR), n // 3); e = np.ones(n); e[:a] = np.linspace(0, 1, a); e[-a:] *= np.linspace(1, 0, a)
    return hp_fast(lp_fast(x, 3000), 180) * e * 0.04
def impact():
    n = int(2.2 * SR); t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(38 + 80 * np.exp(-t / 0.08)) / SR) * env(n, 0.001, 0.6)
    air = lp_fast(rng.standard_normal(n), 3000) * env(n, 0.001, 0.25) * 0.35
    return (boom + air) * 0.9
def riser(dur):
    n = int(dur * SR); x = rng.standard_normal(n); out = np.zeros(n); seg = n // 8
    for i in range(8): s = slice(i * seg, (i + 1) * seg if i < 7 else n); out[s] = hp_fast(x[s], 400 + 900 * i)
    return out * np.linspace(0, 1, n) ** 2 * 0.18

def place(buf, x, at, pan=0.0):
    s = int(at * SR)
    if s >= buf.shape[1]: return
    e = min(buf.shape[1], s + len(x)); seg = x[: e - s]
    buf[0, s:e] += seg * np.sqrt(0.5 * (1 - pan)); buf[1, s:e] += seg * np.sqrt(0.5 * (1 + pan))

def reverb(x, secs=1.6, mix=0.22):
    n = int(secs * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR / (secs / 5)); ir = lp_fast(ir, 6000); ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + n; F = 1 << (L - 1).bit_length()
    wet = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[: len(x)]
    return x * (1 - mix) + wet * mix * 1.6

MOODS = {
    #           bpm  key  progression (scale degrees as semitone roots)  hook instrument  bass style
    'safari':    dict(bpm=112, key=50, prog=[0, 7, 9, 5], kind='kalimba', bass='bass', busy=1),
    'partners':  dict(bpm=100, key=48, prog=[0, 9, 5, 7], kind='keys', bass='bass', busy=0),
    'celebrate': dict(bpm=122, key=53, prog=[0, 5, 9, 7], kind='marimba', bass='log', busy=2),
}
PENT = [0, 2, 4, 7, 9, 12, 14, 16]

def compose(mood, total, end_len=4.2):
    M = MOODS[mood]; beat = 60 / M['bpm']; bar = 4 * beat; key = M['key']
    buf = np.zeros((2, int((total + 2.5) * SR))); music = np.zeros_like(buf); dry = np.zeros_like(buf)
    end_at = total - end_len  # where the end card starts
    place(dry, impact(), 0.0)
    # chord hit with the impact so the first second has tone, not just noise
    for m in (key - 12, key, key + 4 if mood != 'partners' else key + 3, key + 7): place(music, pluck(m + 12, M['kind'], 0.9), 0.0, pan=rng.uniform(-.3, .3))
    groove_from = beat * 2  # groove kicks in fast
    melody_rng = np.random.default_rng({'safari': 3, 'partners': 5, 'celebrate': 11}[mood])
    motif = [PENT[i] for i in melody_rng.integers(0, len(PENT), 8)]
    b = 0
    t = groove_from
    while t < end_at - 0.01:
        root = key + M['prog'][(b // 4) % 4] - 24 + 12
        step = int(round((t - groove_from) / beat))
        in_bar = step % 4
        place(dry, kick(), t)
        if in_bar in (1, 3): place(buf, clap(), t, pan=0.05)
        for s16 in range(4):
            v = (1.0, 0.45, 0.75, 0.5)[s16] * (0.8 if M['busy'] == 0 else 1)
            place(buf, shaker(v), t + s16 * beat / 4, pan=0.35)
        if M['busy'] >= 1: place(buf, hat(0.9), t + beat / 2, pan=-0.3)
        # bass / log drum
        if M['bass'] == 'log':
            for off in ((0.0, 0.75, 1.5, 2.5) if in_bar == 0 else ()):
                place(music, logdrum(root - 12 + (0 if off < 2 else 7)), t + off * beat)
        else:
            if in_bar in (0, 2): place(music, bass(root - 12, beat * 1.6), t + beat * 0.5 if in_bar == 2 else t)
        # pad per bar
        if in_bar == 0:
            r = key + M['prog'][(step // 4) % 4]
            third = 3 if M['prog'][(step // 4) % 4] == 9 else 4
            place(music, pad([r, r + third, r + 7], bar), t)
        # hook: 8th-note pattern, sparser in the first bar and for partners
        if step >= 4 or M['busy'] == 2:
            for e8 in range(2):
                idx = (step * 2 + e8) % 16
                if (idx % 3 == 0) or (M['busy'] == 2 and idx % 4 == 1):
                    m = key + 12 + motif[idx % 8] + (M['prog'][(step // 4) % 4] if idx % 8 == 0 else 0)
                    place(music, pluck(m, M['kind'], 0.85), t + e8 * beat / 2, pan=0.25 if e8 else -0.25)
        t += beat; b += 1
    # build into the end card, then the final chord
    place(buf, riser(min(2.0, end_at - 1)), end_at - min(2.0, end_at - 1))
    place(dry, impact() * 0.8, end_at)
    for m in (key - 12, key, key + 4, key + 7, key + 12, key + 16):
        place(music, pluck(m + 12, M['kind'], 0.8), end_at + 0.02 * (m - key) / 4, pan=rng.uniform(-.4, .4))
    place(music, pad([key, key + 4, key + 7, key + 11], 4.2), end_at)
    for i, off in enumerate((0.9, 1.4, 1.9, 2.4)):  # gentle closing figure
        place(music, pluck(key + 24 + PENT[(i * 2) % 6], M['kind'], 0.5), end_at + off, pan=0.3 * (-1) ** i)
    for ch in range(2): music[ch] = reverb(music[ch], 1.8, 0.28); buf[ch] = reverb(buf[ch], 0.8, 0.08)
    mix = buf + music + dry
    mix = mix[:, : int(total * SR)]
    fade = int(1.0 * SR); mix[:, -fade:] *= np.linspace(1, 0, fade) ** 1.5
    mix = np.tanh(mix * 1.3) / np.tanh(1.3)
    mix /= np.abs(mix).max() / 0.89
    return mix

if __name__ == '__main__':
    mood, secs, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
    x = compose(mood, secs, float(sys.argv[4]) if len(sys.argv) > 4 else 4.2)
    pcm = (x.T * 32767).astype('<i2')
    with wave.open(out, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print(out, f'{secs:.1f}s')
