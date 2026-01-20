// Item categories
export type ItemCategory =
  | 'ore'
  | 'ingot'
  | 'component'
  | 'fluid'
  | 'equipment'
  | 'project-part'
  | 'fuel'
  | 'ammo'
  | 'consumable'
  | 'biomass'

// Building categories
export type BuildingCategory =
  | 'production'
  | 'extraction'
  | 'power-generation'
  | 'power-infrastructure'
  | 'logistics'
  | 'organization'
  | 'foundation'
  | 'wall'
  | 'special'

// Resource node purity
export type NodePurity = 'impure' | 'normal' | 'pure'

// Connection type for inputs/outputs
export interface Connection {
  type: 'solid' | 'fluid'
  count: number
}

// Core game data types
export interface Item {
  id: string
  name: string
  description: string
  category: ItemCategory
  stackSize: number
  sinkPoints: number
  isFluid: boolean
  energyValue?: number // MJ for fuels
  radioactive?: boolean
  tier?: number
}

export interface RecipeIngredient {
  itemId: string
  amount: number
}

export interface RecipeProduct {
  itemId: string
  amount: number
}

export interface Recipe {
  id: string
  name: string
  ingredients: RecipeIngredient[]
  products: RecipeProduct[]
  duration: number // seconds per craft
  producedIn: string[] // building IDs
  isAlternate: boolean
  unlockTier?: number
  unlockMilestone?: string
}

export interface Building {
  id: string
  name: string
  description: string
  category: BuildingCategory
  powerConsumption: number // MW at 100%
  powerConsumptionRange?: [number, number] // for variable power buildings
  somersloopSlots: number
  inputs: Connection[]
  outputs: Connection[]
  dimensions?: {
    width: number
    length: number
    height: number
  }
  unlockTier?: number
  unlockMilestone?: string
}

export interface MinerData {
  id: string
  name: string
  basePower: number
  baseRate: number // items/min on normal node
  unlockTier: number
}

export interface ConveyorData {
  mark: number
  throughput: number // items/min
  unlockTier: number
}

export interface PipelineData {
  mark: number
  throughput: number // m³/min
  unlockTier: number
}

// Game data store
export interface GameData {
  items: Map<string, Item>
  recipes: Map<string, Recipe>
  buildings: Map<string, Building>
  miners: MinerData[]
  conveyors: ConveyorData[]
  pipelines: PipelineData[]
}

// Calculator types
export interface ProductionTarget {
  itemId: string
  rate: number // items per minute
  recipeId?: string // optional specific recipe selection
}

export interface BuildingRequirement {
  buildingId: string
  count: number
  clockSpeed: number
  somersloops: number
  powerConsumption: number
}

export interface ProductionNode {
  itemId: string
  rate: number
  recipeId: string
  buildingId: string
  buildingCount: number
  clockSpeed: number
  children: ProductionNode[]
}

export interface SolverResult {
  buildings: BuildingRequirement[]
  rawMaterials: Map<string, number> // itemId -> rate/min
  intermediates: Map<string, number> // itemId -> rate/min
  totalPower: number
  productionTree: ProductionNode[]
  warnings: string[]
}

// Power calculation constants
export const OVERCLOCK_EXPONENT = 1.321928
export const MAX_CLOCK_SPEED = 250
export const POWER_SHARD_BOOST = 50 // % per shard
export const MAX_POWER_SHARDS = 3

// Purity modifiers for miners
export const PURITY_MODIFIERS: Record<NodePurity, number> = {
  impure: 0.5,
  normal: 1.0,
  pure: 2.0
}
