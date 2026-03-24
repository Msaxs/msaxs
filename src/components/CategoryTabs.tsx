import { useStore } from '../store/useStore'
import { categories } from '../data/mockVideos'
import './CategoryTabs.css'

export default function CategoryTabs() {
  const { activeCategory, setActiveCategory } = useStore()

  return (
    <div className="category-tabs-wrap">
      <div className="category-tabs">
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`cat-tab ${activeCategory === cat.id ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            <span className="cat-icon">{cat.icon}</span>
            <span className="cat-name">{cat.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
