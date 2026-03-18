'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAudio } from '@/lib/audio-context';
import { NowPlayingScreen } from '@/components/now-playing-screen';
import { MiniPlayer } from '@/components/mini-player';
import { NavigationBar } from '@/components/navigation-bar';
import { MOCK_TRACKS } from '@/lib/mock-data';

const MOOD_PILLS = [
  { label: 'SUY 🌧', mood: 'suy' },
  { label: 'OVERDOSE ⚡', mood: 'overdose' },
  { label: 'HYPE 🔥', mood: 'hype' },
  { label: 'CHILL 🌿', mood: 'chill' },
];

export default function HomePage() {
  const { state, play, setQueue } = useAudio();
  const [time, setTime] = useState('--:--');
  const [greeting, setGreeting] = useState('');
  const [isClient, setIsClient] = useState(false);
  const [activeMood, setActiveMood] = useState<string | null>(null);

  useEffect(() => {
    setIsClient(true);
    if (state.queue.length === 0) setQueue(MOCK_TRACKS, 0);

    const update = () => {
      const now = new Date();
      setTime(`${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`);
      const h = now.getHours();
      if (h < 5) setGreeting('LATE NIGHT SUY HOURS');
      else if (h < 12) setGreeting('MORNING ENERGY');
      else if (h < 17) setGreeting('AFTERNOON FLOW');
      else if (h < 21) setGreeting('EVENING MOOD');
      else setGreeting('NIGHT LISTEN');
    };
    update();
    const t = setInterval(update, 60000);
    return () => clearInterval(t);
  }, []);

  const displayTracks = activeMood
    ? MOCK_TRACKS.filter(t => t.mood === activeMood)
    : MOCK_TRACKS;

  return (
    <div style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text-primary)' }} className="min-h-screen flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 pt-6 pb-40">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>

          {/* Header */}
          <div className="flex items-baseline justify-between mb-2">
            <h1 className="font-display font-light" style={{ fontSize: '48px', lineHeight: 1 }}>VIBE</h1>
            <p className="font-mono" style={{ color: 'var(--color-text-tertiary)', fontSize: '11px' }} suppressHydrationWarning>
              {time}
            </p>
          </div>
          <p className="font-mono uppercase mb-10" style={{ color: 'var(--color-text-secondary)', fontSize: '10px', letterSpacing: '0.12em' }} suppressHydrationWarning>
            {isClient ? `IT'S ${time} · ${greeting}` : ''}
          </p>

          {/* Recently Played */}
          <div className="mb-10">
            <p className="font-mono uppercase mb-4" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px', letterSpacing: '0.15em' }}>
              RECENTLY PLAYED
            </p>
            <div className="flex gap-4 overflow-x-auto pb-1">
              {MOCK_TRACKS.slice(0, 5).map((track, i) => (
                <motion.div
                  key={track.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => { setQueue(MOCK_TRACKS, i); play(track); }}
                  className="flex-shrink-0 cursor-pointer"
                  style={{ width: '130px' }}
                >
                  <motion.img
                    src={track.albumArt}
                    alt={track.title}
                    style={{ width: '130px', height: '130px', borderRadius: '10px', objectFit: 'cover', border: '1px solid rgba(255,255,255,0.06)', display: 'block' }}
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.2 }}
                  />
                  <p className="font-display mt-2 line-clamp-1" style={{ color: 'var(--color-text-primary)', fontSize: '12px' }}>{track.title}</p>
                  <p className="font-mono mt-0.5 line-clamp-1" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px' }}>{track.artist}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Mood shelf */}
          <div className="mb-10">
            <p className="font-mono uppercase mb-4" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px', letterSpacing: '0.15em' }}>
              FOR THIS MOOD
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {MOOD_PILLS.map(pill => {
                const active = activeMood === pill.mood;
                return (
                  <motion.button
                    key={pill.mood}
                    onClick={() => setActiveMood(active ? null : pill.mood)}
                    className="flex-shrink-0 font-mono uppercase"
                    style={{
                      fontSize: '10px', padding: '5px 14px', borderRadius: '999px',
                      border: active ? '1px solid var(--color-accent)' : '1px solid rgba(255,255,255,0.1)',
                      color: active ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                      backgroundColor: active ? 'rgba(192,132,252,0.1)' : 'transparent',
                    }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {pill.label}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Top Tracks */}
          <div>
            <p className="font-mono uppercase mb-4" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px', letterSpacing: '0.15em' }}>
              YOUR TOP TRACKS
            </p>
            {displayTracks.map((track, i) => (
              <motion.div
                key={track.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.15 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => { setQueue(MOCK_TRACKS, MOCK_TRACKS.indexOf(track)); play(track); }}
                className="flex items-center gap-3 cursor-pointer"
                style={{ padding: '11px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}
              >
                <p className="font-mono" style={{ color: 'var(--color-text-tertiary)', fontSize: '11px', minWidth: '20px' }}>
                  {String(i + 1).padStart(2, '0')}
                </p>
                <img src={track.albumArt} alt="" style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover' }} />
                <div className="flex-1 min-w-0">
                  <p className="font-display line-clamp-1" style={{ color: 'var(--color-text-primary)', fontSize: '13px' }}>{track.title}</p>
                  <p className="font-mono line-clamp-1" style={{ color: 'var(--color-text-secondary)', fontSize: '10px' }}>{track.artist}</p>
                </div>
                <p className="font-mono" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px' }}>
                  {(track.plays / 1000000).toFixed(1)}M
                </p>
              </motion.div>
            ))}
          </div>

        </motion.div>
      </div>

      {state.currentTrack && <MiniPlayer />}
      <NavigationBar />
      <NowPlayingScreen />
    </div>
  );
}
