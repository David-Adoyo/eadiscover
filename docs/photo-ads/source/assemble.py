# Adds music to each ad video and stitches three reels with smooth transitions.
import json, subprocess, os, sys
ads = json.load(open('ads.json'))
os.makedirs('final', exist_ok=True); os.makedirs('music', exist_ok=True)
def run(a): subprocess.run(a, check=True)
def mood(slug):
    return 'partners' if slug.startswith('partners') else 'celebrate' if slug in ('every-party', 'dhow-proposal', 'honeymoon') else 'safari'
def withmusic(video, mood_, out, end_len):
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video], capture_output=True, text=True).stdout)
    wav = f"music/{os.path.basename(out)[:-4]}.wav"
    run(['python3', 'music.py', mood_, f'{dur:.3f}', wav, str(end_len)])
    run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out])
    return dur
names = {i + 1: f"{i + 1:02d}-{a['slug']}" for i, a in enumerate(ads)}
if 'ads' in sys.argv:
    for n, name in names.items():
        withmusic(f'vid/{name}.mp4', mood(ads[n - 1]['slug']), f'final/{name}-video.mp4', 4.0)  # final chord lands with the button at 3 s
        print('ad', name, flush=True)
REELS = {
    'travellers': [1, 2, 3, 4, 5, 6, 7, 9, 12, 16],
    'celebrations': [13, 14, 15],
    'partners': [17, 18, 19, 20],
}
SEG, T = 4.6, 0.6
FX = ['smoothleft', 'zoomin', 'smoothup', 'circleopen', 'fade', 'slideleft', 'smoothright', 'radial']
if 'reels' in sys.argv:
    for rid, nums in REELS.items():
        clips = [f'vid/{names[n]}.mp4' for n in nums] + [f'vid/end-{rid}.mp4']
        durs = [SEG] * len(nums) + [3.2]
        cmd = ['ffmpeg', '-v', 'error', '-y']
        for c, d in zip(clips, durs): cmd += ['-t', str(d), '-i', c]
        parts, prev, off = [], '[0:v]', 0.0
        for k in range(1, len(clips)):
            off += durs[k - 1] - T
            lab = f'[v{k}]'
            parts.append(f"{prev}[{k}:v]xfade=transition={FX[(k - 1) % len(FX)]}:duration={T}:offset={off:.3f}{lab}")
            prev = lab
        silent = f'reel-{rid}-silent.mp4'
        cmd += ['-filter_complex', ';'.join(parts), '-map', prev, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30', silent]
        run(cmd)
        total = sum(durs) - T * (len(clips) - 1)
        m = 'partners' if rid == 'partners' else 'celebrate' if rid == 'celebrations' else 'safari'
        withmusic(silent, m, f'final/reel-{rid}.mp4', 3.2 + 0.2)  # final chord as the end card arrives
        os.remove(silent)
        print('reel', rid, f'{total:.1f}s', flush=True)
