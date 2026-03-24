import { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useStore } from '../store/useStore'
import './Navbar.css'

export default function Navbar() {
  const navigate = useNavigate()
  const { searchQuery, setSearchQuery, search, isLoggedIn, username, login, logout } = useStore()
  const [inputValue, setInputValue] = useState(searchQuery)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [loginName, setLoginName] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputValue.trim()) {
      search(inputValue.trim())
      navigate(`/search?q=${encodeURIComponent(inputValue.trim())}`)
    }
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (loginName.trim()) {
      login(loginName.trim())
      setShowLoginModal(false)
      setLoginName('')
    }
  }

  useEffect(() => {
    setInputValue(searchQuery)
  }, [searchQuery])

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="navbar-logo">
            <span className="logo-icon">📺</span>
            <span className="logo-text">哔哩哔哩</span>
          </Link>

          <div className="navbar-links">
            <Link to="/" className="nav-link">首页</Link>
            <a className="nav-link">动态</a>
            <a className="nav-link">番剧</a>
            <a className="nav-link">直播</a>
            <a className="nav-link">游戏中心</a>
          </div>

          <form className="navbar-search" onSubmit={handleSearch}>
            <input
              ref={inputRef}
              type="text"
              placeholder="搜索视频、UP主、番剧"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-btn">
              <SearchIcon />
            </button>
          </form>

          <div className="navbar-right">
            {isLoggedIn ? (
              <div className="user-menu">
                <div className="user-avatar" title={username}>
                  {username.slice(0, 1).toUpperCase()}
                </div>
                <span className="username">{username}</span>
                <button className="btn-outline" onClick={logout}>退出</button>
              </div>
            ) : (
              <button className="btn-login" onClick={() => setShowLoginModal(true)}>
                登录
              </button>
            )}
            <button className="btn-upload" title="投稿">
              <span>+</span> 投稿
            </button>
          </div>
        </div>
      </nav>

      {showLoginModal && (
        <div className="modal-overlay" onClick={() => setShowLoginModal(false)}>
          <div className="login-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowLoginModal(false)}>✕</button>
            <div className="modal-logo">
              <span className="logo-icon-lg">📺</span>
              <h2>哔哩哔哩</h2>
            </div>
            <p className="modal-subtitle">知所爱，乐无边</p>
            <form onSubmit={handleLogin} className="login-form">
              <input
                type="text"
                placeholder="输入你的用户名"
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                className="login-input"
                autoFocus
              />
              <button type="submit" className="btn-login-submit">登录</button>
            </form>
            <p className="login-tip">体验版登录 · 无需密码</p>
          </div>
        </div>
      )}
    </>
  )
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  )
}
