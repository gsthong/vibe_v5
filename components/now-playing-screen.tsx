'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAudio } from '@/lib/audio-context';
import { useNowPlaying } from '@/lib/now-playing-context';
import { formatTime } from '@/lib/utils';
import {
  Heart, MoreVertical, ChevronDown,
  Play, Pause, SkipBack, SkipForward,
  Volume2, VolumeX,
} from 'lucide-react';

export function NowPlayingScreen() {
  const { state, togglePlay, seek, setVolume, nextTrack, previousTrack, toggleMute } = useAudio();
  const { showNowPlaying, closeNowPlaying } = useNowPlaying();
  const progressRef = useRef<HTMLDivElement>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [albumKey, setAlbumKey] = useState(0);

  // Flip album art when track changes
  useEffect(() => {
    setAlbumKey(k => k + 1);
  }, [state.currentTrack?.id]);

  // Use duration from track metadata (reliable), fall back to 0
  const duration = state.currentTrack?.duration ?? 0;
  const progressPercent = duration > 0
    ? Math.min(100, (state.currentTime / duration) * 100)
    : 0;

  const handleProgressClick = useCallback((e: React.MouseEvent) => {
    if (!progressRef.current || !duration) return;
    const rect = progressRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seek(pct * duration);
  }, [duration, seek]);

  if (!state.currentTrack) return null;

  return (
    <AnimatePresence>
      {showNowPlaying && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col overflow-hidden"
          style={{ backgroundColor: 'var(--color-bg)' }}
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', stiffness: 300, damping: 32, mass: 1 }}
        >
          {/* Blurred bg */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `url(${state.currentTrack.albumArt})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: 'blur(80px)',
              transform: 'scale(1.4)',
              opacity: 0.14,
            }}
          />
          {/* Dark overlay */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, rgba(8,8,8,0.80) 0%, rgba(8,8,8,0.96) 55%, #080808 100%)',
            }}
          />

          {/* Scrollable content */}
          <div className="relative z-10 flex-1 flex flex-col overflow-y-auto px-6 pt-6 pb-10">
            {/* Header */}
            <div className="flex items-center justify-between mb-10">
              <motion.button onClick={closeNowPlaying} className="p-2 -ml-2" whileTap={{ scale: 0.9 }}>
                <ChevronDown size={24} style={{ color: 'var(--color-text-primary)' }} />
              </motion.button>
              <p className="font-mono uppercase" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px', letterSpacing: '0.2em' }}>
                NOW PLAYING
              </p>
              <button className="p-2 -mr-2">
                <MoreVertical size={20} style={{ color: 'var(--color-text-secondary)' }} />
              </button>
            </div>

            {/* Album art — 3D flip on track change */}
            <div className="flex justify-center mb-10">
              <motion.div
                key={albumKey}
                initial={{ rotateY: 90, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                style={{ perspective: '1200px' }}
              >
                <img
                  src={state.currentTrack.albumArt}
                  alt="Album Art"
                  style={{
                    width: '280px',
                    height: '280px',
                    objectFit: 'cover',
                    borderRadius: '18px',
                    clipPath: 'polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    // FIX: use rgba directly instead of CSS variable concat
                    boxShadow: '0 24px 60px rgba(192, 132, 252, 0.22)',
                  }}
                />
              </motion.div>
            </div>

            {/* Track info */}
            <div className="mb-6">
              <div className="flex items-start justify-between gap-3 mb-1">
                <h1
                  className="font-display font-light italic flex-1"
                  style={{ color: 'var(--color-text-primary)', fontSize: '24px', lineHeight: 1.3 }}
                >
                  {state.currentTrack.title}
                </h1>
                <motion.button
                  onClick={() => setIsFavorite(f => !f)}
                  className="flex-shrink-0 pt-1"
                  whileTap={{ scale: 0.85 }}
                >
                  <Heart
                    size={20}
                    strokeWidth={1.5}
                    fill={isFavorite ? 'var(--color-accent)' : 'none'}
                    style={{ color: isFavorite ? 'var(--color-accent)' : 'var(--color-text-secondary)' }}
                  />
                </motion.button>
              </div>
              <p className="font-mono" style={{ color: 'var(--color-text-secondary)', fontSize: '11px' }}>
                {state.currentTrack.artist} · {state.currentTrack.album}
              </p>
            </div>

            {/* Progress — tall hit area, 2px bar */}
            <div className="mb-2">
              <div
                ref={progressRef}
                onClick={handleProgressClick}
                className="relative flex items-center cursor-pointer"
                style={{ height: '32px' }}
              >
                <div className="absolute w-full rounded-full" style={{ height: '2px', backgroundColor: 'rgba(255,255,255,0.1)' }} />
                <div
                  className="absolute rounded-full"
                  style={{ height: '2px', width: `${progressPercent}%`, backgroundColor: 'var(--color-accent)', transition: 'width 0.1s linear' }}
                />
                {/* Thumb */}
                <div
                  className="absolute w-3 h-3 rounded-full"
                  style={{
                    left: `${progressPercent}%`,
                    transform: 'translateX(-50%)',
                    backgroundColor: 'var(--color-accent)',
                    boxShadow: '0 0 8px rgba(192,132,252,0.5)',
                  }}
                />
              </div>
              <div className="flex justify-between font-mono" style={{ color: 'var(--color-text-secondary)', fontSize: '10px' }}>
                <span>{formatTime(state.currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-16 my-6">
              <motion.button onClick={previousTrack} whileTap={{ scale: 0.9 }} style={{ color: 'var(--color-text-primary)', opacity: 0.7 }}>
                <SkipBack size={22} strokeWidth={1.5} />
              </motion.button>

              <motion.button
                onClick={togglePlay}
                whileTap={{ scale: 0.9 }}
                className={state.isPlaying ? 'animate-pulse-play' : ''}
                style={{ color: 'var(--color-text-primary)' }}
              >
                {state.isPlaying
                  ? <Pause size={36} strokeWidth={1.5} fill="currentColor" />
                  : <Play size={36} strokeWidth={1.5} fill="currentColor" />}
              </motion.button>

              <motion.button onClick={nextTrack} whileTap={{ scale: 0.9 }} style={{ color: 'var(--color-text-primary)', opacity: 0.7 }}>
                <SkipForward size={22} strokeWidth={1.5} />
              </motion.button>
            </div>

            {/* Volume */}
            <div className="flex items-center gap-3 mb-8">
              <motion.button onClick={toggleMute} whileTap={{ scale: 0.9 }}>
                {state.isMuted || state.volume === 0
                  ? <VolumeX size={16} strokeWidth={1.5} style={{ color: 'var(--color-text-secondary)' }} />
                  : <Volume2 size={16} strokeWidth={1.5} style={{ color: 'var(--color-text-secondary)' }} />}
              </motion.button>

              <div
                className="flex-1 relative flex items-center cursor-pointer"
                style={{ height: '20px' }}
                onClick={e => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setVolume(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
                }}
              >
                <div className="absolute w-full rounded-full" style={{ height: '2px', backgroundColor: 'rgba(255,255,255,0.1)' }} />
                <div
                  className="absolute rounded-full"
                  style={{ height: '2px', width: `${(state.isMuted ? 0 : state.volume) * 100}%`, backgroundColor: 'var(--color-accent)' }}
                />
              </div>

              <span className="font-mono" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px', minWidth: '24px', textAlign: 'right' }}>
                {Math.round((state.isMuted ? 0 : state.volume) * 100)}
              </span>
            </div>

            {/* Divider */}
            <div style={{ height: '1px', backgroundColor: 'var(--color-border)', marginBottom: '16px' }} />

            {/* Up Next */}
            <div>
              <p className="font-mono uppercase mb-3" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px', letterSpacing: '0.15em' }}>
                UP NEXT
              </p>
              {state.queue[state.currentQueueIndex + 1] ? (
                <div className="flex items-center gap-3">
                  <img
                    src={state.queue[state.currentQueueIndex + 1].albumArt}
                    alt=""
                    style={{ width: '36px', height: '36px', borderRadius: '6px', objectFit: 'cover' }}
                  />
                  <div>
                    <p className="font-display" style={{ color: 'var(--color-text-secondary)', fontSize: '13px' }}>
                      {state.queue[state.currentQueueIndex + 1].title}
                    </p>
                    <p className="font-mono" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px' }}>
                      {state.queue[state.currentQueueIndex + 1].artist}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="font-mono" style={{ color: 'var(--color-text-tertiary)', fontSize: '11px' }}>END OF QUEUE</p>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
