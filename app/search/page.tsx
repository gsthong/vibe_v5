'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { NavigationBar } from '@/components/navigation-bar';
import { MiniPlayer } from '@/components/mini-player';
import { NowPlayingScreen } from '@/components/now-playing-screen';
import { useAudio } from '@/lib/audio-context';
import { Search as SearchIcon } from 'lucide-react';
import { MOCK_TRACKS } from '@/lib/mock-data';

const MOODS = ['ALL', 'SUY', 'OVERDOSE', 'HYPE', 'CHILL'];

export default function SearchPage() {
  const { state, play, setQueue } = useAudio();
  const [query, setQuery] = useState('');
  const [mood, setMood] = useState('ALL');

  const results = MOCK_TRACKS.filter(t => {
    const q = query.toLowerCase();
    const matchQ = !q || t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q) || t.album.toLowerCase().includes(q);
    const matchM = mood === 'ALL' || t.mood.toUpperCase() === mood;
    return matchQ && matchM;
  });

  const showResults = query || mood !== 'ALL';

  return (
    <div style={{ backgroundColor: 'var(--color-bg)' }} className="min-h-screen flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 pt-6 pb-40">

        <p className="font-mono uppercase mb-8" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px', letterSpacing: '0.15em' }}>
          SEARCH
        </p>

        {/* Input — bottom border only */}
        <div className="relative mb-1">
          <SearchIcon className="absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none" size={15} style={{ color: 'var(--color-text-tertiary)' }} />
          <input
            type="text"
            placeholder="TYPE TO SEARCH"
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full bg-transparent pl-6 py-3 font-mono outline-none"
            style={{
              color: 'var(--color-text-primary)',
              fontSize: '13px',
              borderBottom: '1px solid rgba(255,255,255,0.1)',
              caretColor: 'var(--color-accent)',
            }}
            onFocus={e => { e.currentTarget.style.borderBottomColor = 'var(--color-accent)'; }}
            onBlur={e => { e.currentTarget.style.borderBottomColor = 'rgba(255,255,255,0.1)'; }}
          />
        </div>

        {/* Mood pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 mt-4 mb-8">
          {MOODS.map(m => {
            const active = mood === m;
            return (
              <motion.button
                key={m}
                onClick={() => setMood(m)}
                className="flex-shrink-0 font-mono uppercase"
                style={{
                  fontSize: '10px', padding: '5px 14px', borderRadius: '999px',
                  border: active ? '1px solid var(--color-accent)' : '1px solid rgba(255,255,255,0.1)',
                  color: active ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                  backgroundColor: active ? 'rgba(192,132,252,0.1)' : 'transparent',
                }}
                whileTap={{ scale: 0.95 }}
              >{m}</motion.button>
            );
          })}
        </div>

        {/* Results */}
        {showResults ? (
          results.length > 0 ? (
            <div>
              {results.map((track, i) => (
                <motion.div
                  key={track.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: i * 0.03, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => {
                    setQueue(MOCK_TRACKS, MOCK_TRACKS.findIndex(t => t.id === track.id));
                    play(track);
                  }}
                  // FIX: add position:relative so the absolute accent bar works
                  className="relative flex items-center gap-3 cursor-pointer group"
                  style={{ padding: '11px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                >
                  {/* Accent left bar — shows on hover */}
                  <motion.div
                    className="absolute left-0 top-0 bottom-0 w-[2px] pointer-events-none"
                    style={{ backgroundColor: 'var(--color-accent)' }}
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                  />

                  <img src={track.albumArt} alt="" style={{ width: '48px', height: '48px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-display line-clamp-1" style={{ color: 'var(--color-text-primary)', fontSize: '14px' }}>{track.title}</p>
                    <p className="font-mono line-clamp-1" style={{ color: 'var(--color-text-secondary)', fontSize: '10px' }}>{track.artist}</p>
                  </div>
                  <p className="font-mono flex-shrink-0" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px' }}>
                    {Math.floor(track.duration / 60)}:{String(track.duration % 60).padStart(2, '0')}
                  </p>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="font-mono" style={{ color: 'var(--color-text-tertiary)', fontSize: '11px' }}>NO RESULTS FOUND</p>
            </div>
          )
        ) : (
          <div className="text-center py-16">
            <p className="font-mono" style={{ color: 'var(--color-text-tertiary)', fontSize: '11px' }}>START SEARCHING</p>
          </div>
        )}
      </div>

      {state.currentTrack && <MiniPlayer />}
      <NavigationBar />
      <NowPlayingScreen />
    </div>
  );
}
