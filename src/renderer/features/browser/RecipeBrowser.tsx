import { useState, useMemo, memo } from 'react'
import { useGameDataStore } from '../../stores/game-data'
import type { Item, Recipe } from '@shared/types/game-data'

// Move categories outside component to prevent recreation on every render
const categories = [
  { id: 'all', label: 'All Items' },
  { id: 'ore', label: 'Ores' },
  { id: 'ingot', label: 'Ingots' },
  { id: 'component', label: 'Components' },
  { id: 'fluid', label: 'Fluids' },
  { id: 'project-part', label: 'Project Parts' },
  { id: 'equipment', label: 'Equipment' }
]

function RecipeBrowser(): JSX.Element {
  const { items, recipes, searchItems } = useGameDataStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedItem, setSelectedItem] = useState<Item | null>(null)

  const filteredItems = useMemo(() => {
    let result = searchQuery ? searchItems(searchQuery) : Array.from(items.values())
    if (selectedCategory !== 'all') {
      result = result.filter((item) => item.category === selectedCategory)
    }
    return result.sort((a, b) => a.name.localeCompare(b.name))
  }, [items, searchQuery, selectedCategory, searchItems])

  const itemRecipes = useMemo(() => {
    if (!selectedItem) return []
    return Array.from(recipes.values()).filter((recipe) =>
      recipe.products.some((p) => p.itemId === selectedItem.id)
    )
  }, [selectedItem, recipes])

  const usedInRecipes = useMemo(() => {
    if (!selectedItem) return []
    return Array.from(recipes.values()).filter((recipe) =>
      recipe.ingredients.some((i) => i.itemId === selectedItem.id)
    )
  }, [selectedItem, recipes])

  const getItemById = (id: string): Item | undefined => items.get(id)

  return (
    <div className="flex h-full">
      {/* Item List */}
      <div className="w-80 border-r border-gray-700 flex flex-col">
        {/* Search */}
        <div className="p-4 border-b border-gray-700">
          <input
            type="text"
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500"
          />
        </div>

        {/* Category Filter */}
        <div className="p-4 border-b border-gray-700 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-2 py-1 text-xs rounded-full transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Item List */}
        <div className="flex-1 overflow-y-auto">
          {filteredItems.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              {items.size === 0 ? 'Loading items...' : 'No items found'}
            </div>
          ) : (
            filteredItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className={`w-full px-4 py-3 text-left border-b border-gray-700 hover:bg-gray-800 transition-colors ${
                  selectedItem?.id === item.id ? 'bg-gray-800 border-l-4 border-l-orange-500' : ''
                }`}
              >
                <div className="font-medium text-white">{item.name}</div>
                <div className="text-xs text-gray-500 capitalize">{item.category}</div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Item Details */}
      <div className="flex-1 overflow-y-auto">
        {selectedItem ? (
          <div className="p-6">
            {/* Item Header */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white">{selectedItem.name}</h2>
              <p className="text-gray-400 mt-1">{selectedItem.description}</p>
              <div className="flex gap-4 mt-3">
                <span className="px-2 py-1 bg-gray-700 rounded text-sm capitalize">
                  {selectedItem.category}
                </span>
                {selectedItem.tier && (
                  <span className="px-2 py-1 bg-gray-700 rounded text-sm">
                    Tier {selectedItem.tier}
                  </span>
                )}
                <span className="px-2 py-1 bg-gray-700 rounded text-sm">
                  Stack: {selectedItem.stackSize}
                </span>
                {selectedItem.sinkPoints > 0 && (
                  <span className="px-2 py-1 bg-gray-700 rounded text-sm">
                    Sink: {selectedItem.sinkPoints} pts
                  </span>
                )}
              </div>
            </div>

            {/* Recipes to produce this item */}
            {itemRecipes.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-white mb-3">Production Recipes</h3>
                <div className="space-y-3">
                  {itemRecipes.map((recipe) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      getItem={getItemById}
                      isAlternate={recipe.isAlternate}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Recipes that use this item */}
            {usedInRecipes.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Used In</h3>
                <div className="space-y-3">
                  {usedInRecipes.slice(0, 10).map((recipe) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      getItem={getItemById}
                      isAlternate={recipe.isAlternate}
                    />
                  ))}
                  {usedInRecipes.length > 10 && (
                    <p className="text-gray-500 text-sm">
                      And {usedInRecipes.length - 10} more recipes...
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500">
            <div className="text-center">
              <div className="text-4xl mb-2">📖</div>
              <p>Select an item to view details</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

interface RecipeCardProps {
  recipe: Recipe
  getItem: (id: string) => Item | undefined
  isAlternate: boolean
}

const RecipeCard = memo(function RecipeCard({ recipe, getItem, isAlternate }: RecipeCardProps): JSX.Element {
  const outputPerMin = (amount: number, duration: number) => {
    return ((amount / duration) * 60).toFixed(1)
  }

  return (
    <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-medium text-white">{recipe.name}</h4>
        {isAlternate && (
          <span className="px-2 py-0.5 bg-purple-900 text-purple-300 text-xs rounded">
            Alternate
          </span>
        )}
      </div>

      <div className="flex items-center gap-4">
        {/* Ingredients */}
        <div className="flex-1">
          <div className="text-xs text-gray-500 mb-1">Ingredients</div>
          <div className="space-y-1">
            {recipe.ingredients.map((ing) => {
              const item = getItem(ing.itemId)
              return (
                <div key={ing.itemId} className="flex justify-between text-sm">
                  <span className="text-gray-300">{item?.name || ing.itemId}</span>
                  <span className="text-orange-400">
                    {outputPerMin(ing.amount, recipe.duration)}/min
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Arrow */}
        <div className="text-gray-500 text-xl">→</div>

        {/* Products */}
        <div className="flex-1">
          <div className="text-xs text-gray-500 mb-1">Products</div>
          <div className="space-y-1">
            {recipe.products.map((prod) => {
              const item = getItem(prod.itemId)
              return (
                <div key={prod.itemId} className="flex justify-between text-sm">
                  <span className="text-gray-300">{item?.name || prod.itemId}</span>
                  <span className="text-green-400">
                    {outputPerMin(prod.amount, recipe.duration)}/min
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="mt-3 text-xs text-gray-500">
        Craft time: {recipe.duration}s | Produced in: {recipe.producedIn.join(', ')}
      </div>
    </div>
  )
})

export default RecipeBrowser
