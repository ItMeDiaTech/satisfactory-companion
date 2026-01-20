import { useState, useMemo, useCallback } from 'react'
import { useGameDataStore } from '../../stores/game-data'
import { calculateBuildingsNeeded, calculatePower } from './utils/calculator-utils'
import SearchableSelect from '../../components/common/SearchableSelect'
import type { Item, Recipe } from '@shared/types/game-data'

function BuildingCalculator(): JSX.Element {
  const { items, recipes, buildings } = useGameDataStore()
  const [selectedItem, setSelectedItem] = useState<Item | null>(null)
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null)
  const [targetRate, setTargetRate] = useState<number>(60)
  const [clockSpeed, setClockSpeed] = useState<number>(100)
  const [somersloops, setSomersloops] = useState<number>(0)

  // Get all items that have recipes producing them
  const allItems = useMemo(() => {
    return Array.from(items.values())
      .filter(item =>
        Array.from(recipes.values()).some(r =>
          r.products.some(p => p.itemId === item.id)
        )
      )
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [items, recipes])

  const availableRecipes = useMemo(() => {
    if (!selectedItem) return []
    return Array.from(recipes.values()).filter((recipe) =>
      recipe.products.some((p) => p.itemId === selectedItem.id)
    )
  }, [selectedItem, recipes])

  const calculation = useMemo(() => {
    if (!selectedRecipe || !targetRate) return null

    const building = buildings.get(selectedRecipe.producedIn[0])
    if (!building) return null

    const product = selectedRecipe.products.find((p) => p.itemId === selectedItem?.id)
    if (!product) return null

    const outputPerCycle = product.amount
    const cyclesPerMinute = 60 / selectedRecipe.duration
    const baseOutputPerMinute = outputPerCycle * cyclesPerMinute

    const amplification = building.somersloopSlots > 0
      ? (somersloops / building.somersloopSlots) * 100
      : 0

    const result = calculateBuildingsNeeded(
      targetRate,
      baseOutputPerMinute,
      clockSpeed,
      amplification
    )

    const powerPerBuilding = calculatePower(
      building.powerConsumption,
      clockSpeed,
      somersloops,
      building.somersloopSlots
    )

    const ingredientRates = selectedRecipe.ingredients.map((ing) => {
      const item = items.get(ing.itemId)
      const ratePerCycle = ing.amount
      const ratePerMinute = (ratePerCycle * cyclesPerMinute * (clockSpeed / 100) * result.buildingCount).toFixed(1)
      return {
        item,
        itemId: ing.itemId,
        rate: parseFloat(ratePerMinute)
      }
    })

    return {
      ...result,
      powerPerBuilding,
      totalPower: powerPerBuilding * result.buildingCount,
      building,
      ingredientRates
    }
  }, [selectedRecipe, selectedItem, targetRate, clockSpeed, somersloops, buildings, items])

  const handleItemSelect = useCallback((item: Item | null) => {
    setSelectedItem(item)
    if (item) {
      // Auto-select first recipe
      const itemRecipes = Array.from(recipes.values()).filter((recipe) =>
        recipe.products.some((p) => p.itemId === item.id)
      )
      if (itemRecipes.length > 0) {
        setSelectedRecipe(itemRecipes[0])
      }
    } else {
      setSelectedRecipe(null)
    }
  }, [recipes])

  const getBuilding = useCallback((recipeId: string) => {
    const recipe = recipes.get(recipeId)
    if (!recipe) return null
    return buildings.get(recipe.producedIn[0])
  }, [recipes, buildings])

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Building Calculator</h1>
      <p className="text-gray-400 mb-6">
        Calculate how many buildings you need for a specific production rate.
      </p>

      {/* Item Selection */}
      <div className="bg-gray-800 rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold text-white mb-4">1. Select Item</h2>

        <SearchableSelect
          items={allItems}
          value={selectedItem}
          onChange={handleItemSelect}
          getLabel={(item) => item.name}
          getSubLabel={(item) => item.category}
          getKey={(item) => item.id}
          placeholder="Search or browse items..."
          groupBy={(item) => item.category}
        />

        {selectedItem && (
          <div className="mt-4 p-4 bg-gray-700 rounded-lg">
            <div className="font-medium text-white">{selectedItem.name}</div>
            <div className="text-sm text-gray-400">{selectedItem.description}</div>
          </div>
        )}
      </div>

      {/* Recipe Selection */}
      {selectedItem && availableRecipes.length > 0 && (
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">2. Select Recipe</h2>

          <div className="space-y-2">
            {availableRecipes.map((recipe) => (
              <button
                key={recipe.id}
                onClick={() => setSelectedRecipe(recipe)}
                className={`w-full p-4 rounded-lg text-left transition-colors ${
                  selectedRecipe?.id === recipe.id
                    ? 'bg-orange-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <span className="font-medium">{recipe.name}</span>
                    {recipe.isAlternate && (
                      <span className="ml-2 px-2 py-0.5 bg-purple-900 text-purple-300 text-xs rounded">
                        Alternate
                      </span>
                    )}
                  </div>
                  <span className="text-sm opacity-75">
                    {recipe.producedIn.join(', ')}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Settings */}
      {selectedRecipe && (
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">3. Configure</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm text-gray-400 mb-2">
                Target Rate (items/min)
              </label>
              <input
                type="number"
                value={targetRate}
                onChange={(e) => setTargetRate(parseFloat(e.target.value) || 0)}
                min="0"
                step="1"
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">
                Clock Speed (%)
              </label>
              <input
                type="number"
                value={clockSpeed}
                onChange={(e) => setClockSpeed(Math.min(250, Math.max(1, parseFloat(e.target.value) || 100)))}
                min="1"
                max="250"
                step="1"
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-orange-500"
              />
              <div className="text-xs text-gray-500 mt-1">
                {clockSpeed > 100 ? `Needs ${Math.ceil((clockSpeed - 100) / 50)} Power Shard(s)` : 'No Power Shards needed'}
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">
                Somersloops
              </label>
              <input
                type="number"
                value={somersloops}
                onChange={(e) => {
                  const building = getBuilding(selectedRecipe.id)
                  const max = building?.somersloopSlots || 0
                  setSomersloops(Math.min(max, Math.max(0, parseInt(e.target.value) || 0)))
                }}
                min="0"
                max={getBuilding(selectedRecipe.id)?.somersloopSlots || 0}
                step="1"
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-orange-500"
              />
              <div className="text-xs text-gray-500 mt-1">
                Max: {getBuilding(selectedRecipe.id)?.somersloopSlots || 0} slots
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {calculation && (
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Results</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Building Count */}
            <div className="bg-gray-700 rounded-lg p-4">
              <div className="text-sm text-gray-400 mb-1">Buildings Required</div>
              <div className="text-3xl font-bold text-orange-500">
                {calculation.buildingCount} × {calculation.building.name}
              </div>
              <div className="text-sm text-gray-400 mt-1">
                Actual output: {calculation.actualOutput.toFixed(1)}/min
              </div>
            </div>

            {/* Power */}
            <div className="bg-gray-700 rounded-lg p-4 border-l-4 border-yellow-500">
              <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
                <span>⚡</span>
                <span>Power Consumption</span>
              </div>
              <div className="text-3xl font-bold text-yellow-500">
                {calculation.totalPower.toFixed(1)} MW
              </div>
              <div className="text-sm text-gray-400 mt-1">
                {calculation.powerPerBuilding.toFixed(1)} MW per building
              </div>
            </div>
          </div>

          {/* Ingredients */}
          <div className="mt-6">
            <h3 className="text-sm font-medium text-gray-400 mb-3">Required Inputs</h3>
            <div className="space-y-2">
              {calculation.ingredientRates.map((ing) => (
                <div key={ing.itemId} className="flex justify-between items-center p-3 bg-gray-700 rounded-lg">
                  <span className="text-white">{ing.item?.name || ing.itemId}</span>
                  <span className="text-orange-400 font-medium">{ing.rate}/min</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default BuildingCalculator
