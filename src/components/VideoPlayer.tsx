import { useRef, useState, useEffect, useCallback } from 'react'
import { Video } from '../data/mockVideos'
import { useStore } from '../store/useStore'
import DanmakuOverlay from './DanmakuOverlay'
import './VideoPlayer.css'

interface Props {
  video: Video
}

export default function VideoPlayer({ video }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLInputElement>(null)
  const danmakuInputRef = useRef<HTMLInputElement>(null)

  const { danmakuEnabled, toggleDanmaku, volume, setVolume } = useStore()

  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [buffered, setBuffered] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [containerSize, setContainerSize] = useState({ width: 800, height: 450 })
  const [danmakuItems, setDanmakuItems] = useState(video.danmaku)
  const [danmakuInput, setDanmakuInput] = useState('')
  const [showDanmakuInput, setShowDanmakuInput] = useState(false)
  const [quality] = useState('1080P')
  const controlsTimer = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    const el = videoRef.current
    if (!el) return
    el.volume = volume / 100
    el.load()
    setPlaying(false)
    setCurrentTime(0)
    setDuration(0)
    setDanmakuItems(video.danmaku)
  }, [video.id])

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume / 100
    }
  }, [volume])

  useEffect(() => {
    const obs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        })
      }
    })
    if (containerRef.current) obs.observe(containerRef.current)
    return () => obs.disconnect()
  }, [])

  const togglePlay = useCallback(() => {
    const el = videoRef.current
    if (!el) return
    if (el.paused) {
      el.play().catch(() => {})
    } else {
      el.pause()
    }
  }, [])

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === 'INPUT') return
    if (e.code === 'Space') { e.preventDefault(); togglePlay() }
    if (e.code === 'ArrowRight') { if (videoRef.current) videoRef.current.currentTime += 5 }
    if (e.code === 'ArrowLeft') { if (videoRef.current) videoRef.current.currentTime -= 5 }
    if (e.code === 'ArrowUp') { setVolume(Math.min(100, volume + 5)) }
    if (e.code === 'ArrowDown') { setVolume(Math.max(0, volume - 5)) }
  }, [togglePlay, volume, setVolume])

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  const handleMouseMove = () => {
    setShowControls(true)
    clearTimeout(controlsTimer.current)
    controlsTimer.current = setTimeout(() => {
      if (playing) setShowControls(false)
    }, 3000)
  }

  const handleMouseLeave = () => {
    if (playing) {
      clearTimeout(controlsTimer.current)
      controlsTimer.current = setTimeout(() => setShowControls(false), 1000)
    }
  }

  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sec = Math.floor(s % 60)
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const t = parseFloat(e.target.value)
    if (videoRef.current) videoRef.current.currentTime = t
    setCurrentTime(t)
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  const sendDanmaku = () => {
    if (!danmakuInput.trim()) return
    const colors = ['#ffffff', '#ffd700', '#ff69b4', '#87ceeb', '#98fb98', '#ff8c00']
    const newDanmaku = {
      id: `user-${Date.now()}`,
      text: danmakuInput.trim(),
      time: currentTime + 0.1,
      color: colors[Math.floor(Math.random() * colors.length)],
      type: 'scroll' as const,
    }
    setDanmakuItems((prev) => [...prev, newDanmaku])
    setDanmakuInput('')
    setShowDanmakuInput(false)
  }

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0
  const bufferedPct = duration > 0 ? (buffered / duration) * 100 : 0

  return (
    <div
      className={`player-wrap ${isFullscreen ? 'fullscreen' : ''}`}
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <video
        ref={videoRef}
        className="player-video"
        src={video.videoUrl}
        onClick={togglePlay}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={() => {
          const el = videoRef.current
          if (!el) return
          setCurrentTime(el.currentTime)
          if (el.buffered.length > 0) {
            setBuffered(el.buffered.end(el.buffered.length - 1))
          }
        }}
        onLoadedMetadata={() => {
          if (videoRef.current) setDuration(videoRef.current.duration)
        }}
        preload="metadata"
      />

      <DanmakuOverlay
        danmaku={danmakuItems}
        currentTime={currentTime}
        enabled={danmakuEnabled}
        containerWidth={containerSize.width}
        containerHeight={containerSize.height}
      />

      {/* Play/Pause overlay */}
      {!playing && (
        <div className="player-paused-overlay" onClick={togglePlay}>
          <div className="big-play-btn">
            <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
              <circle cx="30" cy="30" r="30" fill="rgba(0,0,0,0.6)" />
              <polygon points="24,18 46,30 24,42" fill="white" />
            </svg>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className={`player-controls ${showControls || !playing ? 'visible' : ''}`}>
        {/* Progress bar */}
        <div className="progress-area">
          <div className="progress-track">
            <div className="progress-buffered" style={{ width: `${bufferedPct}%` }} />
            <div className="progress-played" style={{ width: `${progressPct}%` }} />
            <input
              ref={progressRef}
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              onChange={handleSeek}
              className="progress-slider"
            />
          </div>
        </div>

        {/* Bottom controls */}
        <div className="controls-bottom">
          <div className="controls-left">
            <button className="ctrl-btn" onClick={togglePlay} title={playing ? '暂停' : '播放'}>
              {playing ? <PauseIcon /> : <PlayIcon />}
            </button>

            <div className="volume-group">
              <button className="ctrl-btn" title="音量" onClick={() => setVolume(volume === 0 ? 80 : 0)}>
                {volume === 0 ? <MuteIcon /> : <VolumeIcon />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="volume-slider"
              />
              <span className="volume-label">{volume}</span>
            </div>

            <span className="time-display">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="controls-right">
            <button
              className={`ctrl-btn danmaku-toggle ${danmakuEnabled ? 'active' : ''}`}
              onClick={toggleDanmaku}
              title={danmakuEnabled ? '关闭弹幕' : '开启弹幕'}
            >
              弹幕
            </button>

            <button
              className="ctrl-btn"
              onClick={() => setShowDanmakuInput((v) => !v)}
              title="发送弹幕"
            >
              <SendIcon />
            </button>

            <span className="quality-badge">{quality}</span>

            <button className="ctrl-btn" onClick={toggleFullscreen} title={isFullscreen ? '退出全屏' : '全屏'}>
              {isFullscreen ? <ExitFullscreenIcon /> : <FullscreenIcon />}
            </button>
          </div>
        </div>

        {/* Danmaku input */}
        {showDanmakuInput && (
          <div className="danmaku-input-bar">
            <input
              ref={danmakuInputRef}
              type="text"
              placeholder="发个友善的弹幕吧~ (Enter 发送)"
              value={danmakuInput}
              onChange={(e) => setDanmakuInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') sendDanmaku()
                if (e.key === 'Escape') setShowDanmakuInput(false)
              }}
              className="danmaku-input"
              autoFocus
              maxLength={100}
            />
            <button className="danmaku-send-btn" onClick={sendDanmaku}>发送</button>
          </div>
        )}
      </div>
    </div>
  )
}

function PlayIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21" /></svg>
}
function PauseIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
}
function VolumeIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11,5 6,9 2,9 2,15 6,15 11,19" /><path d="M19.07,4.93a10,10,0,0,1,0,14.14" /><path d="M15.54,8.46a5,5,0,0,1,0,7.07" /></svg>
}
function MuteIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11,5 6,9 2,9 2,15 6,15 11,19" /><line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" /></svg>
}
function FullscreenIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15,3 21,3 21,9" /><polyline points="9,21 3,21 3,15" /><line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" /></svg>
}
function ExitFullscreenIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="4,14 10,14 10,20" /><polyline points="20,10 14,10 14,4" /><line x1="10" y1="14" x2="3" y2="21" /><line x1="21" y1="3" x2="14" y2="10" /></svg>
}
function SendIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22,2 15,22 11,13 2,9" /></svg>
}
