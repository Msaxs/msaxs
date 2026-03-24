import { useNavigate } from 'react-router-dom'
import { Video, formatViews } from '../data/mockVideos'
import { useStore } from '../store/useStore'
import './VideoCard.css'

interface Props {
  video: Video
  size?: 'normal' | 'small'
}

export default function VideoCard({ video, size = 'normal' }: Props) {
  const navigate = useNavigate()
  const { setCurrentVideo } = useStore()

  const handleClick = () => {
    setCurrentVideo(video)
    navigate(`/video/${video.id}`)
    window.scrollTo(0, 0)
  }

  return (
    <div className={`video-card ${size}`} onClick={handleClick}>
      <div className="card-thumb">
        <img
          src={video.thumbnail}
          alt={video.title}
          loading="lazy"
          onError={(e) => {
            const t = e.target as HTMLImageElement
            t.src = `https://picsum.photos/seed/${video.id}/480/270`
          }}
        />
        <span className="card-duration">{video.duration}</span>
        <div className="card-hover-play">
          <PlayIcon />
        </div>
      </div>
      <div className="card-info">
        <h3 className="card-title" title={video.title}>
          {video.title}
        </h3>
        <div className="card-meta">
          <span className="card-uploader">{video.uploader}</span>
          <span className="card-stats">
            <EyeIcon /> {formatViews(video.views)} · 弹幕 {formatViews(video.danmakuCount)}
          </span>
        </div>
      </div>
    </div>
  )
}

function PlayIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="white">
      <circle cx="12" cy="12" r="12" fill="rgba(0,0,0,0.6)" />
      <polygon points="10,8 18,12 10,16" fill="white" />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ display: 'inline', verticalAlign: 'middle', marginRight: 2 }}>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}
