import { create } from 'zustand'
import Fuse from 'fuse.js'
import type { Item, Recipe, Building, GameData, MinerData, ConveyorData, PipelineData } from '@shared/types/game-data'

// Import static game data
import itemsData from '../../../resources/data/items.json'
import recipesData from '../../../resources/data/recipes.json'
import buildingsData from '../../../resources/data/buildings.json'

interface GameDataState {
  items: Map<string, Item>
  recipes: Map<string, Recipe>
  buildings: Map<string, Building>
  miners: MinerData[]
  conveyors: ConveyorData[]
  pipelines: PipelineData[]
  isLoaded: boolean
  dataSource: 'bundled' | 'parsed'

  // Derived state for O(1) recipe lookups
  recipesByProduct: Map<string, Recipe[]>
  recipesByIngredient: Map<string, Recipe[]>

  // Actions
  loadBundledData: () => void
  searchItems: (query: string) => Item[]
  searchRecipes: (query: string) => Recipe[]
  getRecipesForItem: (itemId: string) => Recipe[]
  getRecipesUsingItem: (itemId: string) => Recipe[]
}

// Create Fuse.js instances for fuzzy search
let itemsFuse: Fuse<Item> | null = null
let recipesFuse: Fuse<Recipe> | null = null

export const useGameDataStore = create<GameDataState>((set, get) => ({
  items: new Map(),
  recipes: new Map(),
  buildings: new Map(),
  miners: [],
  conveyors: [],
  pipelines: [],
  isLoaded: false,
  dataSource: 'bundled',
  recipesByProduct: new Map(),
  recipesByIngredient: new Map(),

  loadBundledData: () => {
    // Convert JSON arrays to Maps
    const items = new Map<string, Item>()
    const recipes = new Map<string, Recipe>()
    const buildings = new Map<string, Building>()

    // Load items
    for (const item of itemsData as Item[]) {
      items.set(item.id, item)
    }

    // Load recipes
    for (const recipe of recipesData as Recipe[]) {
      recipes.set(recipe.id, recipe)
    }

    // Load buildings
    for (const building of buildingsData as Building[]) {
      buildings.set(building.id, building)
    }

    // Static reference data
    const miners: MinerData[] = [
      { id: 'miner-mk1', name: 'Miner Mk.1', basePower: 5, baseRate: 60, unlockTier: 0 },
      { id: 'miner-mk2', name: 'Miner Mk.2', basePower: 15, baseRate: 120, unlockTier: 4 },
      { id: 'miner-mk3', name: 'Miner Mk.3', basePower: 45, baseRate: 240, unlockTier: 8 }
    ]

    const conveyors: ConveyorData[] = [
      { mark: 1, throughput: 60, unlockTier: 0 },
      { mark: 2, throughput: 120, unlockTier: 2 },
      { mark: 3, throughput: 270, unlockTier: 4 },
      { mark: 4, throughput: 480, unlockTier: 5 },
      { mark: 5, throughput: 780, unlockTier: 7 },
      { mark: 6, throughput: 1200, unlockTier: 8 }
    ]

    const pipelines: PipelineData[] = [
      { mark: 1, throughput: 300, unlockTier: 3 },
      { mark: 2, throughput: 600, unlockTier: 7 }
    ]

    // Build derived state for O(1) recipe lookups
    const recipesByProduct = new Map<string, Recipe[]>()
    const recipesByIngredient = new Map<string, Recipe[]>()

    for (const recipe of recipes.values()) {
      // Index by product
      for (const product of recipe.products) {
        const existing = recipesByProduct.get(product.itemId) || []
        existing.push(recipe)
        recipesByProduct.set(product.itemId, existing)
      }
      // Index by ingredient
      for (const ingredient of recipe.ingredients) {
        const existing = recipesByIngredient.get(ingredient.itemId) || []
        existing.push(recipe)
        recipesByIngredient.set(ingredient.itemId, existing)
      }
    }

    // Reset Fuse instances for lazy initialization
    itemsFuse = null
    recipesFuse = null

    set({
      items,
      recipes,
      buildings,
      miners,
      conveyors,
      pipelines,
      recipesByProduct,
      recipesByIngredient,
      isLoaded: true,
      dataSource: 'bundled'
    })
  },

  searchItems: (query: string): Item[] => {
    const { items } = get()
    if (!query.trim()) {
      return Array.from(items.values())
    }

    // Lazy initialize Fuse.js on first search
    if (!itemsFuse) {
      itemsFuse = new Fuse(Array.from(items.values()), {
        keys: ['name', 'description', 'category'],
        threshold: 0.3,
        includeScore: true
      })
    }

    return itemsFuse.search(query).map((result) => result.item)
  },

  searchRecipes: (query: string): Recipe[] => {
    const { recipes } = get()
    if (!query.trim()) {
      return Array.from(recipes.values())
    }

    // Lazy initialize Fuse.js on first search
    if (!recipesFuse) {
      recipesFuse = new Fuse(Array.from(recipes.values()), {
        keys: ['name'],
        threshold: 0.3,
        includeScore: true
      })
    }

    return recipesFuse.search(query).map((result) => result.item)
  },

  getRecipesForItem: (itemId: string): Recipe[] => {
    return get().recipesByProduct.get(itemId) || []
  },

  getRecipesUsingItem: (itemId: string): Recipe[] => {
    return get().recipesByIngredient.get(itemId) || []
  }
}))

// Initialize data on module load
if (typeof window !== 'undefined') {
  useGameDataStore.getState().loadBundledData()
}
