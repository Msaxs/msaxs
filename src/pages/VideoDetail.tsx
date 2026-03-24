import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { mockVideos, formatViews, formatFans } from '../data/mockVideos'
import VideoPlayer from '../components/VideoPlayer'
import VideoCard from '../components/VideoCard'
import './VideoDetail.css'

export default function VideoDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    setCurrentVideo,
    getRecommended,
    likedVideos, toggleLike,
    coinedVideos, toggleCoin,
    favoritedVideos, toggleFavorite,
    followedUsers, toggleFollow,
    isLoggedIn,
  } = useStore()

  const video = mockVideos.find((v) => v.id === id)
  const recommended = video ? getRecommended(video.id) : []

  const [comment, setComment] = useState('')
  const [comments, setComments] = useState([
    { id: 1, user: '小明', avatar: 'https://i.pravatar.cc/40?img=3', text: '真的太棒了！！！感谢up主的精心制作', likes: 234, time: '3小时前' },
    { id: 2, user: '宇宙观察员', avatar: 'https://i.pravatar.cc/40?img=7', text: '已三连，期待下一期！', likes: 156, time: '5小时前' },
    { id: 3, user: '追番狂魔', avatar: 'https://i.pravatar.cc/40?img=11', text: '内容质量真的很高，讲解清晰易懂', likes: 89, time: '1天前' },
    { id: 4, user: '科技爱好者', avatar: 'https://i.pravatar.cc/40?img=16', text: '第一次看就被圈粉了，立刻关注了！', likes: 67, time: '1天前' },
    { id: 5, user: '路人甲', avatar: 'https://i.pravatar.cc/40?img=22', text: '好看好看好看！！', likes: 45, time: '2天前' },
  ])

  useEffect(() => {
    if (!video) { navigate('/'); return }
    setCurrentVideo(video)
    document.title = `${video.title} - 哔哩哔哩`
    window.scrollTo(0, 0)
  }, [id, video, navigate, setCurrentVideo])

  if (!video) return null

  const isLiked = likedVideos.has(video.id)
  const isCoin = coinedVideos.has(video.id)
  const isFav = favoritedVideos.has(video.id)
  const isFollowed = followedUsers.has(video.uploader)

  const handleAction = (action: () => void) => {
    if (!isLoggedIn) {
      alert('请先登录！')
      return
    }
    action()
  }

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault()
    if (!comment.trim()) return
    if (!isLoggedIn) { alert('请先登录！'); return }
    const newComment = {
      id: Date.now(),
      user: useStore.getState().username || '匿名用户',
      avatar: 'https://i.pravatar.cc/40?img=60',
      text: comment.trim(),
      likes: 0,
      time: '刚刚',
    }
    setComments((prev) => [newComment, ...prev])
    setComment('')
  }

  return (
    <div className="video-detail">
      <div className="vd-inner">
        {/* Main content */}
        <div className="vd-main">
          <VideoPlayer video={video} />

          <div className="vd-info">
            {/* Category & Title */}
            <div className="vd-category">
              <span className="category-badge">{video.category}</span>
            </div>
            <h1 className="vd-title">{video.title}</h1>

            {/* Stats row */}
            <div className="vd-stats-row">
              <span className="vd-stat">
                <EyeIcon /> {formatViews(video.views)} 播放
              </span>
              <span className="vd-stat">
                <DmIcon /> {formatViews(video.danmakuCount)} 弹幕
              </span>
              <span className="vd-stat vd-date">
                {video.uploadDate}
              </span>
            </div>

            {/* Tags */}
            <div className="vd-tags">
              {video.tags.map((tag) => (
                <span key={tag} className="vd-tag">#{tag}</span>
              ))}
            </div>
          </div>

          {/* Uploader info */}
          <div className="uploader-card">
            <div className="uploader-left">
              <img src={video.uploaderAvatar} alt={video.uploader} className="uploader-avatar" />
              <div className="uploader-info">
                <div className="uploader-name">{video.uploader}</div>
                <div className="uploader-fans">{formatFans(video.uploaderFans)}</div>
              </div>
            </div>
            <button
              className={`btn-follow ${isFollowed ? 'followed' : ''}`}
              onClick={() => handleAction(() => toggleFollow(video.uploader))}
            >
              {isFollowed ? '✓ 已关注' : '+ 关注'}
            </button>
          </div>

          {/* Action buttons */}
          <div className="vd-actions">
            <button
              className={`action-btn ${isLiked ? 'active' : ''}`}
              onClick={() => handleAction(() => toggleLike(video.id))}
            >
              <ThumbIcon />
              <span>{formatViews(video.likes + (isLiked ? 1 : 0))}</span>
              <small>点赞</small>
            </button>

            <button
              className={`action-btn ${isCoin ? 'active' : ''}`}
              onClick={() => handleAction(() => toggleCoin(video.id))}
            >
              <CoinIcon />
              <span>{formatViews(video.coins + (isCoin ? 1 : 0))}</span>
              <small>投币</small>
            </button>

            <button
              className={`action-btn ${isFav ? 'active' : ''}`}
              onClick={() => handleAction(() => toggleFavorite(video.id))}
            >
              <StarIcon filled={isFav} />
              <span>{formatViews(video.favorites + (isFav ? 1 : 0))}</span>
              <small>收藏</small>
            </button>

            <button className="action-btn">
              <ShareIcon />
              <span>{formatViews(video.shares)}</span>
              <small>分享</small>
            </button>
          </div>

          {/* Description */}
          <div className="vd-desc">
            <p>{video.description}</p>
          </div>

          {/* Comments */}
          <div className="comments-section">
            <h3 className="comments-title">
              <CommentIcon /> 评论 <span className="comments-count">({comments.length})</span>
            </h3>

            <form className="comment-form" onSubmit={handleComment}>
              <img
                src={isLoggedIn ? 'https://i.pravatar.cc/40?img=60' : 'https://i.pravatar.cc/40?img=99'}
                alt="avatar"
                className="comment-avatar"
              />
              <div className="comment-input-wrap">
                <input
                  type="text"
                  placeholder={isLoggedIn ? '发一条友善的评论吧~' : '登录后即可发表评论'}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="comment-input"
                  disabled={!isLoggedIn}
                />
                {comment.trim() && (
                  <button type="submit" className="comment-submit">发布</button>
                )}
              </div>
            </form>

            <div className="comments-list">
              {comments.map((c) => (
                <div key={c.id} className="comment-item">
                  <img src={c.avatar} alt={c.user} className="comment-avatar" />
                  <div className="comment-body">
                    <div className="comment-user">{c.user}</div>
                    <div className="comment-text">{c.text}</div>
                    <div className="comment-footer">
                      <span className="comment-time">{c.time}</span>
                      <button className="comment-like-btn">
                        <ThumbIcon /> {c.likes}
                      </button>
                      <button className="comment-reply-btn">回复</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="vd-sidebar">
          <h3 className="sidebar-title">推荐视频</h3>
          <div className="sidebar-videos">
            {recommended.map((v) => (
              <VideoCard key={v.id} video={v} size="small" />
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}

function EyeIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ display: 'inline', marginRight: 3, verticalAlign: 'middle' }}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
}
function DmIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ display: 'inline', marginRight: 3, verticalAlign: 'middle' }}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
}
function ThumbIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z" /><path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" /></svg>
}
function CoinIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
}
function StarIcon({ filled }: { filled: boolean }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" /></svg>
}
function ShareIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" /></svg>
}
function CommentIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
}
