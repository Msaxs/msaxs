import { useEffect } from 'react'
import { useStore } from '../store/useStore'
import CategoryTabs from '../components/CategoryTabs'
import VideoCard from '../components/VideoCard'
import './Home.css'

export default function Home() {
  const { activeCategory, getVideosByCategory } = useStore()
  const videos = getVideosByCategory(activeCategory)

  useEffect(() => {
    document.title = '哔哩哔哩 (゜-゜)つロ 干杯~-bilibili'
  }, [])

  return (
    <div className="home">
      <div className="home-inner">
        <CategoryTabs />

        {videos.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📭</span>
            <p>暂无视频内容</p>
          </div>
        ) : (
          <div className="video-grid">
            {videos.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
