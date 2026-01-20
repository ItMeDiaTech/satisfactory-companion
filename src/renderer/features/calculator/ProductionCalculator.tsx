import { useState, useMemo, useCallback, memo } from 'react'
import { useGameDataStore } from '../../stores/game-data'
import { calculatePower } from './utils/calculator-utils'
import SearchableSelect from '../../components/common/SearchableSelect'
import type { Item } from '@shared/types/game-data'

interface ProductionNode {
  itemId: string
  itemName: string
  rate: number
  recipeId: string | null
  recipeName: string
  buildingId: string | null
  buildingName: string
  buildingCount: number
  power: number
  isRawMaterial: boolean
  children: ProductionNode[]
}

interface ProductionResult {
  tree: ProductionNode[]
  buildings: Map<string, { count: number; power: number }>
  rawMaterials: Map<string, number>
  totalPower: number
}

function ProductionCalculator(): JSX.Element {
  const { items, recipes, buildings } = useGameDataStore()
  const [selectedItem, setSelectedItem] = useState<Item | null>(null)
  const [targetRate, setTargetRate] = useState<number>(10)
  const [result, setResult] = useState<ProductionResult | null>(null)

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

  const handleItemSelect = useCallback((item: Item | null) => {
    setSelectedItem(item)
    setResult(null)
  }, [])

  const solveProductionChain = (itemId: string, rate: number, visited = new Set<string>()): ProductionNode => {
    const item = items.get(itemId)

    // Find recipes that produce this item
    const itemRecipes = Array.from(recipes.values()).filter(
      (recipe) => recipe.products.some((p) => p.itemId === itemId) && !recipe.isAlternate
    )

    // If no recipe, this is a raw material
    if (itemRecipes.length === 0) {
      return {
        itemId,
        itemName: item?.name || itemId,
        rate,
        recipeId: null,
        recipeName: 'Raw Material',
        buildingId: null,
        buildingName: 'Miner/Extractor',
        buildingCount: 0,
        power: 0,
        isRawMaterial: true,
        children: []
      }
    }

    // Use first non-alternate recipe
    const recipe = itemRecipes[0]
    const product = recipe.products.find((p) => p.itemId === itemId)!
    const building = buildings.get(recipe.producedIn[0])

    // Calculate cycles needed per minute
    const outputPerCycle = product.amount
    const cycleTime = recipe.duration
    const outputPerMinute = (outputPerCycle / cycleTime) * 60

    // Calculate buildings needed
    const buildingCount = Math.ceil(rate / outputPerMinute)
    const actualOutput = outputPerMinute * buildingCount

    // Calculate power
    const basePower = building?.powerConsumption || 0
    const power = calculatePower(basePower, 100, 0, building?.somersloopSlots || 0) * buildingCount

    // Solve for ingredients
    const children: ProductionNode[] = []
    for (const ingredient of recipe.ingredients) {
      const ingredientRate = (ingredient.amount / outputPerCycle) * rate

      // Prevent infinite recursion
      if (!visited.has(ingredient.itemId)) {
        visited.add(ingredient.itemId)
        children.push(solveProductionChain(ingredient.itemId, ingredientRate, visited))
      }
    }

    return {
      itemId,
      itemName: item?.name || itemId,
      rate,
      recipeId: recipe.id,
      recipeName: recipe.name,
      buildingId: building?.id || null,
      buildingName: building?.name || recipe.producedIn[0],
      buildingCount,
      power,
      isRawMaterial: false,
      children
    }
  }

  const aggregateResults = (node: ProductionNode): ProductionResult => {
    const buildings = new Map<string, { count: number; power: number }>()
    const rawMaterials = new Map<string, number>()
    let totalPower = 0

    const traverse = (n: ProductionNode) => {
      if (n.isRawMaterial) {
        const existing = rawMaterials.get(n.itemId) || 0
        rawMaterials.set(n.itemId, existing + n.rate)
      } else {
        if (n.buildingId) {
          const existing = buildings.get(n.buildingId) || { count: 0, power: 0 }
          buildings.set(n.buildingId, {
            count: existing.count + n.buildingCount,
            power: existing.power + n.power
          })
        }
        totalPower += n.power
      }

      for (const child of n.children) {
        traverse(child)
      }
    }

    traverse(node)

    return {
      tree: [node],
      buildings,
      rawMaterials,
      totalPower
    }
  }

  const handleCalculate = () => {
    if (!selectedItem) return

    const tree = solveProductionChain(selectedItem.id, targetRate)
    const result = aggregateResults(tree)
    setResult(result)
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-2">Production Calculator</h1>
      <p className="text-gray-400 mb-6">
        Calculate the entire production chain for an item, including all buildings and raw materials.
      </p>

      {/* Input Section */}
      <div className="bg-gray-800 rounded-lg p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Item Search */}
          <div className="md:col-span-2">
            <label className="block text-sm text-gray-400 mb-2">Target Item</label>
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
          </div>

          {/* Target Rate */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Target Rate (items/min)</label>
            <input
              type="number"
              value={targetRate}
              onChange={(e) => setTargetRate(parseFloat(e.target.value) || 0)}
              min="0"
              step="1"
              className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>

        <button
          onClick={handleCalculate}
          disabled={!selectedItem || !targetRate}
          className="mt-6 px-6 py-3 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
        >
          Calculate Production Chain
        </button>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-800 rounded-lg p-4 border-l-4 border-yellow-500">
              <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
                <span>⚡</span>
                <span>Total Power</span>
              </div>
              <div className="text-2xl font-bold text-yellow-500">
                {result.totalPower.toFixed(1)} MW
              </div>
            </div>

            <div className="bg-gray-800 rounded-lg p-4">
              <div className="text-sm text-gray-400 mb-1">Building Types</div>
              <div className="text-2xl font-bold text-blue-400">
                {result.buildings.size}
              </div>
            </div>

            <div className="bg-gray-800 rounded-lg p-4">
              <div className="text-sm text-gray-400 mb-1">Raw Materials</div>
              <div className="text-2xl font-bold text-green-400">
                {result.rawMaterials.size}
              </div>
            </div>
          </div>

          {/* Buildings Required */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Buildings Required</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from(result.buildings.entries()).map(([buildingId, data]) => {
                const building = buildings.get(buildingId)
                return (
                  <div key={buildingId} className="bg-gray-700 rounded-lg p-4">
                    <div className="font-medium text-white">{building?.name || buildingId}</div>
                    <div className="flex justify-between mt-2">
                      <span className="text-orange-400">×{data.count}</span>
                      <span className="text-yellow-400">{data.power.toFixed(1)} MW</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Raw Materials */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Raw Materials Required</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from(result.rawMaterials.entries()).map(([itemId, rate]) => {
                const item = items.get(itemId)
                return (
                  <div key={itemId} className="bg-gray-700 rounded-lg p-4 flex justify-between items-center">
                    <span className="text-white">{item?.name || itemId}</span>
                    <span className="text-green-400 font-medium">{rate.toFixed(1)}/min</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Production Tree */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Production Chain</h3>
            <div className="space-y-2">
              {result.tree.map((node) => (
                <ProductionTreeNode key={node.itemId} node={node} depth={0} items={items} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

interface ProductionTreeNodeProps {
  node: ProductionNode
  depth: number
  items: Map<string, Item>
}

const ProductionTreeNode = memo(function ProductionTreeNode({ node, depth, items }: ProductionTreeNodeProps): JSX.Element {
  const [expanded, setExpanded] = useState(depth < 2)

  return (
    <div style={{ marginLeft: depth * 20 }}>
      <div
        className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
          node.isRawMaterial ? 'bg-green-900/30' : 'bg-gray-700 hover:bg-gray-600'
        }`}
        onClick={() => setExpanded(!expanded)}
      >
        {node.children.length > 0 && (
          <span className="text-gray-400">{expanded ? '▼' : '▶'}</span>
        )}

        <div className="flex-1">
          <span className="text-white font-medium">{node.itemName}</span>
          <span className="text-orange-400 ml-2">{node.rate.toFixed(1)}/min</span>
        </div>

        {!node.isRawMaterial && (
          <div className="text-sm text-gray-400">
            {node.buildingCount}× {node.buildingName}
          </div>
        )}

        {node.isRawMaterial && (
          <span className="px-2 py-0.5 bg-green-900 text-green-300 text-xs rounded">
            Raw
          </span>
        )}
      </div>

      {expanded && node.children.length > 0 && (
        <div className="mt-1 space-y-1">
          {node.children.map((child) => (
            <ProductionTreeNode key={child.itemId} node={child} depth={depth + 1} items={items} />
          ))}
        </div>
      )}
    </div>
  )
})

export default ProductionCalculator
