'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { NavigationBar } from '@/components/navigation-bar';
import { MiniPlayer } from '@/components/mini-player';
import { NowPlayingScreen } from '@/components/now-playing-screen';
import { useAudio } from '@/lib/audio-context';
import { MOCK_TRACKS } from '@/lib/mock-data';

export default function StatsPage() {
  const { state, play, setQueue } = useAudio();

  const stats = useMemo(() => {
    const totalDuration = MOCK_TRACKS.reduce((s, t) => s + t.duration, 0);
    const moodCounts = { suy: 0, overdose: 0, hype: 0, chill: 0 } as Record<string, number>;
    MOCK_TRACKS.forEach(t => { moodCounts[t.mood]++; });
    return {
      totalTracks: MOCK_TRACKS.length,
      totalMinutes: Math.floor(totalDuration / 60),
      uniqueArtists: new Set(MOCK_TRACKS.map(t => t.artist)).size,
      avgLength: Math.floor(totalDuration / MOCK_TRACKS.length),
      moodCounts,
    };
  }, []);

  const now = new Date();
  const weekNum = Math.ceil(now.getDate() / 7);
  const topTracks = [...MOCK_TRACKS].sort((a, b) => b.plays - a.plays).slice(0, 5);
  const maxPlays = Math.max(...topTracks.map(t => t.plays));

  const moods = [
    { key: 'suy', label: 'SUY' },
    { key: 'overdose', label: 'OVERDOSE' },
    { key: 'hype', label: 'HYPE' },
    { key: 'chill', label: 'CHILL' },
  ];

  return (
    <div style={{ backgroundColor: 'var(--color-bg)' }} className="min-h-screen flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 pt-6 pb-40">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <p className="font-mono uppercase mb-1" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px', letterSpacing: '0.15em' }}>WEEKLY REPORT</p>
          <p className="font-mono" style={{ color: 'var(--color-text-secondary)', fontSize: '11px' }}>
            WEEK {weekNum} · {now.getFullYear()}
          </p>
        </motion.div>

        {/* Streak */}
        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="text-center mb-10"
          style={{ padding: '40px 24px', border: '1px solid var(--color-border)', borderRadius: '12px' }}
        >
          <p className="font-display font-light" style={{ color: 'var(--color-text-primary)', fontSize: '72px', lineHeight: 1 }}>12</p>
          <p className="font-mono uppercase mt-3" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px', letterSpacing: '0.15em' }}>DAY STREAK</p>
        </motion.div>

        {/* Stats grid */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="grid grid-cols-2 mb-10"
          style={{ border: '1px solid var(--color-border)', borderRadius: '12px', overflow: 'hidden' }}
        >
          {[
            { label: 'TRACKS', value: stats.totalTracks },
            { label: 'MINUTES', value: stats.totalMinutes },
            { label: 'ARTISTS', value: stats.uniqueArtists },
            { label: 'AVG LENGTH', value: `${stats.avgLength}s` },
          ].map((s, i) => (
            <div
              key={s.label}
              style={{
                padding: '22px 18px',
                borderRight: i % 2 === 0 ? '1px solid var(--color-border)' : 'none',
                borderBottom: i < 2 ? '1px solid var(--color-border)' : 'none',
              }}
            >
              <p className="font-mono" style={{ color: 'var(--color-text-primary)', fontSize: '28px', fontWeight: 300 }}>{s.value}</p>
              <p className="font-mono uppercase mt-1" style={{ color: 'var(--color-text-tertiary)', fontSize: '9px', letterSpacing: '0.1em' }}>{s.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Top This Week */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="mb-10">
          <p className="font-mono uppercase mb-5" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px', letterSpacing: '0.15em' }}>TOP THIS WEEK</p>
          {topTracks.map((track, i) => (
            <motion.div
              key={track.id}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.04 }}
              onClick={() => { setQueue(MOCK_TRACKS, MOCK_TRACKS.indexOf(track)); play(track); }}
              className="relative flex items-center gap-3 cursor-pointer"
              style={{ padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}
            >
              {/* Ghost rank number */}
              <p className="font-mono font-light absolute pointer-events-none select-none"
                style={{ color: 'rgba(255,255,255,0.04)', fontSize: '52px', left: '-4px', top: '-4px', lineHeight: 1 }}>
                {String(i + 1).padStart(2, '0')}
              </p>
              <img src={track.albumArt} alt="" style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0, position: 'relative' }} />
              <div className="flex-1 min-w-0 relative">
                <p className="font-display line-clamp-1" style={{ color: 'var(--color-text-primary)', fontSize: '13px' }}>{track.title}</p>
                <p className="font-mono" style={{ color: 'var(--color-text-secondary)', fontSize: '10px' }}>{track.artist}</p>
              </div>
              {/* Play count bar */}
              <div style={{ width: '80px', height: '2px', backgroundColor: 'rgba(255,255,255,0.08)', flexShrink: 0, borderRadius: '1px' }}>
                <motion.div
                  style={{ height: '100%', backgroundColor: 'var(--color-accent)', borderRadius: '1px' }}
                  initial={{ width: 0 }}
                  animate={{ width: `${(track.plays / maxPlays) * 100}%` }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.3 + i * 0.05 }}
                />
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Mood Breakdown */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <p className="font-mono uppercase mb-5" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px', letterSpacing: '0.15em' }}>MOOD BREAKDOWN</p>
          <div className="space-y-4">
            {moods.map(({ key, label }, i) => {
              const pct = Math.round((stats.moodCounts[key] / stats.totalTracks) * 100) || 0;
              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ delay: 0.25 + i * 0.04 }}
                  className="flex items-center gap-4"
                >
                  <p className="font-mono uppercase" style={{ color: 'var(--color-text-secondary)', fontSize: '10px', minWidth: '64px' }}>{label}</p>
                  <div className="flex-1" style={{ height: '2px', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '1px' }}>
                    <motion.div
                      style={{ height: '100%', backgroundColor: 'var(--color-accent)', borderRadius: '1px' }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.35 + i * 0.06 }}
                    />
                  </div>
                  <p className="font-mono" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px', minWidth: '28px', textAlign: 'right' }}>{pct}%</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

      </div>

      {state.currentTrack && <MiniPlayer />}
      <NavigationBar />
      <NowPlayingScreen />
    </div>
  );
}
