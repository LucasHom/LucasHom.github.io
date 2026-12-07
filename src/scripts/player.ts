// ==========================================================================
// player.ts: the music player's "brain". Shared by the mini player (corner)
// and the full player (music page). There's exactly one <audio> element,
// inside MiniPlayer.astro, and it survives page changes, so music keeps
// playing while you browse. Nothing ever autoplays.
//
// Any UI can listen for updates with:
//   document.addEventListener('player:update', (e) => e.detail ...)
// ==========================================================================

export type Track = { title: string; file: string; cover?: string | null; notes?: string; start?: boolean };

export type PlayerState = {
  tracks: Track[];
  index: number;
  playing: boolean;
  time: number;
  duration: number;
  volume: number;   // 0 to 1
  muted: boolean;
  error: string | null;
};

export type Player = ReturnType<typeof createPlayer>;

function createPlayer(audio: HTMLAudioElement) {
  const tracks: Track[] = JSON.parse(audio.dataset.tracks || '[]');
  let index = Math.max(0, tracks.findIndex((t) => t.start)); // the song marked start: true in tracks.yaml
  let error: string | null = null;
  // volume is remembered between visits
  const saved = Number(localStorage.getItem('volume'));
  if (localStorage.getItem('volume') !== null && Number.isFinite(saved)) audio.volume = Math.min(1, Math.max(0, saved));

  const state = (): PlayerState => ({
    tracks,
    index,
    playing: !audio.paused,
    time: audio.currentTime || 0,
    duration: Number.isFinite(audio.duration) ? audio.duration : 0,
    volume: audio.volume,
    muted: audio.muted,
    error,
  });
  const emit = () => document.dispatchEvent(new CustomEvent('player:update', { detail: state() }));

  const load = (i: number) => {
    if (!tracks.length) return;
    index = (i + tracks.length) % tracks.length;
    error = null;
    audio.src = tracks[index].file;
    emit();
  };

  const play = async () => {
    if (!tracks.length) return;
    if (!audio.src) load(index);
    try {
      await audio.play();
    } catch {
      error = `couldn't play ${tracks[index].file}`;
      emit();
    }
  };

  const api = {
    state,
    play,
    pause: () => audio.pause(),
    toggle: () => (audio.paused ? play() : audio.pause()),
    select: (i: number) => { load(i); play(); },
    next: () => { const was = !audio.paused; load(index + 1); if (was) play(); },
    // "back" restarts the song if you're more than 3s in, like most players
    prev: () => {
      if (audio.currentTime > 3) { audio.currentTime = 0; return; }
      const was = !audio.paused;
      load(index - 1);
      if (was) play();
    },
    setVolume: (v: number) => {
      audio.volume = Math.min(1, Math.max(0, v));
      audio.muted = audio.volume === 0;
      localStorage.setItem('volume', String(audio.volume));
    },
    toggleMute: () => {
      if (audio.muted && audio.volume === 0) api.setVolume(0.5); // unmuting from 0: come back at half
      else audio.muted = !audio.muted;
    },
    seek: (fraction: number) => {
      if (Number.isFinite(audio.duration)) audio.currentTime = fraction * audio.duration;
    },
  };

  ['play', 'pause', 'timeupdate', 'loadedmetadata', 'volumechange'].forEach((ev) => audio.addEventListener(ev, emit));
  // when a song ends, go to the next one (stops after the last song)
  audio.addEventListener('ended', () => {
    if (index < tracks.length - 1) { load(index + 1); play(); } else emit();
  });
  audio.addEventListener('error', () => {
    if (!audio.src) return;
    error = `missing file: ${tracks[index]?.file}`;
    emit();
  });

  return api;
}

/** Get the one shared player (created the first time it's asked for). */
export function getPlayer(): Player | null {
  const w = window as unknown as { __sitePlayer?: Player };
  if (w.__sitePlayer) return w.__sitePlayer;
  const audio = document.getElementById('site-audio') as HTMLAudioElement | null;
  if (!audio) return null;
  w.__sitePlayer = createPlayer(audio);
  return w.__sitePlayer;
}

/** 83 → "1:23" */
export const formatTime = (s: number) =>
  `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
