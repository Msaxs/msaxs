import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useStore } from '../store/useStore'
import VideoCard from '../components/VideoCard'
import './Search.css'

export default function Search() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const { search, searchResults, searchQuery } = useStore()

  useEffect(() => {
    if (query) {
      search(query)
      document.title = `${query} - 搜索结果 - 哔哩哔哩`
    }
  }, [query])

  return (
    <div className="search-page">
      <div className="search-inner">
        <div className="search-header">
          <h2 className="search-heading">
            "{query}" 的搜索结果
          </h2>
          <span className="search-count">{searchResults.length} 个视频</span>
        </div>

        {searchResults.length === 0 ? (
          <div className="no-results">
            <span className="no-results-icon">🔍</span>
            <p>没有找到相关内容</p>
            <span>换个关键词试试吧</span>
          </div>
        ) : (
          <div className="search-grid">
            {searchResults.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
