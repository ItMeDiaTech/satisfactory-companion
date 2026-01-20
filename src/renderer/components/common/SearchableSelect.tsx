import { useState, useMemo, useRef, useEffect } from 'react'
import Fuse from 'fuse.js'

interface SearchableSelectProps<T> {
  items: T[]
  value: T | null
  onChange: (item: T | null) => void
  getLabel: (item: T) => string
  getSubLabel?: (item: T) => string
  getKey: (item: T) => string
  placeholder?: string
  groupBy?: (item: T) => string
  disabled?: boolean
}

function SearchableSelect<T>({
  items,
  value,
  onChange,
  getLabel,
  getSubLabel,
  getKey,
  placeholder = 'Search or select...',
  groupBy,
  disabled = false
}: SearchableSelectProps<T>): JSX.Element {
  const [searchQuery, setSearchQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Create Fuse instance for fuzzy search
  const fuse = useMemo(() => {
    return new Fuse(items, {
      keys: ['name', 'description', 'category'],
      threshold: 0.4,
      getFn: (item, path) => {
        if (path[0] === 'name') return getLabel(item)
        if (path[0] === 'category' && getSubLabel) return getSubLabel(item)
        return ''
      }
    })
  }, [items, getLabel, getSubLabel])

  // Filter items based on search
  const filteredItems = useMemo(() => {
    if (!searchQuery) return items
    return fuse.search(searchQuery).map(result => result.item)
  }, [searchQuery, items, fuse])

  // Group items by category
  const groupedItems = useMemo(() => {
    const itemsToGroup = filteredItems
    if (!groupBy) return [{ category: '', items: itemsToGroup }]

    const groups = new Map<string, T[]>()
    itemsToGroup.forEach(item => {
      const category = groupBy(item)
      if (!groups.has(category)) {
        groups.set(category, [])
      }
      groups.get(category)!.push(item)
    })

    return Array.from(groups.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([category, items]) => ({ category, items }))
  }, [filteredItems, groupBy])

  // Flatten for keyboard navigation
  const flatItems = useMemo(() => {
    return groupedItems.flatMap(g => g.items)
  }, [groupedItems])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true)
        e.preventDefault()
      }
      return
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setHighlightedIndex(prev => Math.min(prev + 1, flatItems.length - 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setHighlightedIndex(prev => Math.max(prev - 1, 0))
        break
      case 'Enter':
        e.preventDefault()
        if (flatItems[highlightedIndex]) {
          handleSelect(flatItems[highlightedIndex])
        }
        break
      case 'Escape':
        setIsOpen(false)
        setSearchQuery('')
        break
    }
  }

  const handleSelect = (item: T) => {
    onChange(item)
    setIsOpen(false)
    setSearchQuery('')
    setHighlightedIndex(0)
  }

  const handleClear = () => {
    onChange(null)
    setSearchQuery('')
    inputRef.current?.focus()
  }

  const toggleDropdown = () => {
    if (!disabled) {
      setIsOpen(!isOpen)
      if (!isOpen) {
        setSearchQuery('')
        setHighlightedIndex(0)
      }
    }
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Input with dropdown toggle */}
      <div className="flex">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            placeholder={value ? getLabel(value) : placeholder}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setIsOpen(true)
              setHighlightedIndex(0)
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            className={`w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-l-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 ${
              disabled ? 'opacity-50 cursor-not-allowed' : ''
            } ${value && !searchQuery ? 'placeholder-white' : ''}`}
          />
          {value && !searchQuery && (
            <button
              onClick={handleClear}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white p-1"
              type="button"
            >
              <span className="text-sm">✕</span>
            </button>
          )}
        </div>
        <button
          onClick={toggleDropdown}
          disabled={disabled}
          type="button"
          className={`px-4 py-3 bg-gray-600 border border-gray-600 border-l-0 rounded-r-lg text-gray-300 hover:bg-gray-500 transition-colors ${
            disabled ? 'opacity-50 cursor-not-allowed' : ''
          } ${isOpen ? 'bg-gray-500' : ''}`}
        >
          <span className={`inline-block transition-transform ${isOpen ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </button>
      </div>

      {/* Selected item badge (when visible) */}
      {value && !isOpen && (
        <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 bg-orange-600/20 border border-orange-600/40 rounded-lg">
          <span className="text-orange-400 font-medium">{getLabel(value)}</span>
          {getSubLabel && (
            <span className="text-gray-400 text-sm">({getSubLabel(value)})</span>
          )}
          <button
            onClick={handleClear}
            className="text-gray-400 hover:text-white ml-1"
            type="button"
          >
            ✕
          </button>
        </div>
      )}

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-gray-700 border border-gray-600 rounded-lg shadow-xl z-20 max-h-80 overflow-y-auto">
          {flatItems.length === 0 ? (
            <div className="px-4 py-3 text-gray-400 text-center">
              No items found
            </div>
          ) : (
            groupedItems.map((group) => (
              <div key={group.category || 'ungrouped'}>
                {group.category && (
                  <div className="px-4 py-2 text-xs font-semibold text-orange-400 uppercase tracking-wider bg-gray-800 sticky top-0">
                    {group.category}
                  </div>
                )}
                {group.items.map((item) => {
                  const index = flatItems.indexOf(item)
                  const isHighlighted = index === highlightedIndex

                  return (
                    <button
                      key={getKey(item)}
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setHighlightedIndex(index)}
                      className={`w-full px-4 py-2.5 text-left flex justify-between items-center transition-colors ${
                        isHighlighted
                          ? 'bg-orange-600 text-white'
                          : 'text-gray-200 hover:bg-gray-600'
                      }`}
                    >
                      <span className="font-medium">{getLabel(item)}</span>
                      {getSubLabel && (
                        <span className={`text-sm ${isHighlighted ? 'text-orange-200' : 'text-gray-400'}`}>
                          {getSubLabel(item)}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default SearchableSelect
