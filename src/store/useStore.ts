import { create } from 'zustand'
import { Video, mockVideos } from '../data/mockVideos'

interface AppState {
  videos: Video[]
  currentVideo: Video | null
  searchQuery: string
  searchResults: Video[]
  activeCategory: string
  isLoggedIn: boolean
  username: string
  likedVideos: Set<string>
  coinedVideos: Set<string>
  favoritedVideos: Set<string>
  followedUsers: Set<string>
  danmakuEnabled: boolean
  volume: number

  setCurrentVideo: (video: Video) => void
  setSearchQuery: (query: string) => void
  search: (query: string) => void
  setActiveCategory: (category: string) => void
  login: (username: string) => void
  logout: () => void
  toggleLike: (videoId: string) => void
  toggleCoin: (videoId: string) => void
  toggleFavorite: (videoId: string) => void
  toggleFollow: (userId: string) => void
  toggleDanmaku: () => void
  setVolume: (v: number) => void
  getVideosByCategory: (category: string) => Video[]
  getRecommended: (videoId: string) => Video[]
}

export const useStore = create<AppState>((set, get) => ({
  videos: mockVideos,
  currentVideo: null,
  searchQuery: '',
  searchResults: [],
  activeCategory: 'recommend',
  isLoggedIn: false,
  username: '',
  likedVideos: new Set(),
  coinedVideos: new Set(),
  favoritedVideos: new Set(),
  followedUsers: new Set(),
  danmakuEnabled: true,
  volume: 80,

  setCurrentVideo: (video) => set({ currentVideo: video }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  search: (query) => {
    const q = query.toLowerCase()
    const results = mockVideos.filter(
      (v) =>
        v.title.toLowerCase().includes(q) ||
        v.uploader.toLowerCase().includes(q) ||
        v.tags.some((t) => t.toLowerCase().includes(q)) ||
        v.category.toLowerCase().includes(q)
    )
    set({ searchResults: results, searchQuery: query })
  },

  setActiveCategory: (category) => set({ activeCategory: category }),

  login: (username) => set({ isLoggedIn: true, username }),

  logout: () => set({ isLoggedIn: false, username: '' }),

  toggleLike: (videoId) =>
    set((state) => {
      const s = new Set(state.likedVideos)
      s.has(videoId) ? s.delete(videoId) : s.add(videoId)
      return { likedVideos: s }
    }),

  toggleCoin: (videoId) =>
    set((state) => {
      const s = new Set(state.coinedVideos)
      s.has(videoId) ? s.delete(videoId) : s.add(videoId)
      return { coinedVideos: s }
    }),

  toggleFavorite: (videoId) =>
    set((state) => {
      const s = new Set(state.favoritedVideos)
      s.has(videoId) ? s.delete(videoId) : s.add(videoId)
      return { favoritedVideos: s }
    }),

  toggleFollow: (userId) =>
    set((state) => {
      const s = new Set(state.followedUsers)
      s.has(userId) ? s.delete(userId) : s.add(userId)
      return { followedUsers: s }
    }),

  toggleDanmaku: () => set((state) => ({ danmakuEnabled: !state.danmakuEnabled })),

  setVolume: (v) => set({ volume: v }),

  getVideosByCategory: (category) => {
    if (category === 'recommend') return mockVideos
    const categoryMap: Record<string, string> = {
      anime: '动漫',
      game: '游戏',
      music: '音乐',
      tech: '科技',
      life: '生活',
      food: '美食',
      sport: '运动',
      travel: '旅行',
    }
    const cat = categoryMap[category]
    if (!cat) return mockVideos
    return mockVideos.filter((v) => v.category === cat)
  },

  getRecommended: (videoId) => {
    return mockVideos.filter((v) => v.id !== videoId).slice(0, 8)
  },
}))
