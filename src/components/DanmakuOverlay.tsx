import { useEffect, useRef, useState, useCallback } from 'react'
import { DanmakuItem } from '../data/mockVideos'
import './DanmakuOverlay.css'

interface Props {
  danmaku: DanmakuItem[]
  currentTime: number
  enabled: boolean
  containerWidth: number
  containerHeight: number
}

interface ActiveDanmaku extends DanmakuItem {
  key: string
  lane: number
  startTime: number
  speed: number
}

const LANE_HEIGHT = 32
const MAX_LANES = 8

function getRandomSpeed(text: string) {
  const base = 80 + text.length * 2
  return base + Math.random() * 40
}

export default function DanmakuOverlay({ danmaku, currentTime, enabled, containerWidth, containerHeight }: Props) {
  const [activeDanmaku, setActiveDanmaku] = useState<ActiveDanmaku[]>([])
  const shownIds = useRef<Set<string>>(new Set())
  const laneTimers = useRef<number[]>(new Array(MAX_LANES).fill(0))
  const animFrameRef = useRef<number>(0)

  const findFreeLane = useCallback(() => {
    const now = Date.now()
    for (let i = 0; i < MAX_LANES; i++) {
      if (laneTimers.current[i] <= now) {
        return i
      }
    }
    return Math.floor(Math.random() * MAX_LANES)
  }, [])

  useEffect(() => {
    if (!enabled) return

    const toShow = danmaku.filter(
      (d) => d.type === 'scroll' && Math.abs(d.time - currentTime) < 0.5 && !shownIds.current.has(d.id)
    )

    if (toShow.length === 0) return

    toShow.forEach((d) => {
      shownIds.current.add(d.id)
      const lane = findFreeLane()
      const speed = getRandomSpeed(d.text)
      const duration = (containerWidth + 300) / speed * 1000
      laneTimers.current[lane] = Date.now() + duration * 0.6

      const item: ActiveDanmaku = {
        ...d,
        key: `${d.id}-${Date.now()}`,
        lane,
        startTime: Date.now(),
        speed,
      }

      setActiveDanmaku((prev) => [...prev.slice(-30), item])
    })
  }, [currentTime, danmaku, enabled, containerWidth, findFreeLane])

  useEffect(() => {
    if (!enabled) {
      setActiveDanmaku([])
    }
  }, [enabled])

  // Reset shown ids when video resets
  useEffect(() => {
    if (currentTime < 1) {
      shownIds.current.clear()
    }
  }, [currentTime])

  const handleAnimEnd = (key: string) => {
    setActiveDanmaku((prev) => prev.filter((d) => d.key !== key))
  }

  if (!enabled) return null

  return (
    <div className="danmaku-overlay">
      {activeDanmaku.map((d) => (
        <DanmakuText
          key={d.key}
          item={d}
          containerWidth={containerWidth}
          onEnd={() => handleAnimEnd(d.key)}
        />
      ))}
    </div>
  )
}

interface DanmakuTextProps {
  item: ActiveDanmaku
  containerWidth: number
  onEnd: () => void
}

function DanmakuText({ item, containerWidth, onEnd }: DanmakuTextProps) {
  const duration = (containerWidth + 300) / item.speed

  return (
    <span
      className="danmaku-text"
      style={{
        top: `${item.lane * LANE_HEIGHT + 8}px`,
        color: item.color,
        animationDuration: `${duration}s`,
        textShadow: `1px 1px 2px rgba(0,0,0,0.8), -1px -1px 2px rgba(0,0,0,0.8)`,
      }}
      onAnimationEnd={onEnd}
    >
      {item.text}
    </span>
  )
}
