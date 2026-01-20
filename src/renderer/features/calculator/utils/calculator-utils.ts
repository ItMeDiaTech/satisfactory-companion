import { OVERCLOCK_EXPONENT } from '@shared/types/game-data'

/**
 * Calculate how many buildings are needed for a target production rate
 */
export function calculateBuildingsNeeded(
  targetRate: number,      // items per minute desired
  baseOutputPerMinute: number,  // base output at 100% clock
  clockSpeed: number = 100,  // 1-250%
  amplification: number = 0  // 0-100% (from somersloops)
): { buildingCount: number; actualOutput: number; efficiency: number } {
  // Calculate effective output per building
  const clockMultiplier = clockSpeed / 100
  const amplificationMultiplier = 1 + (amplification / 100)
  const effectiveOutput = baseOutputPerMinute * clockMultiplier * amplificationMultiplier

  // Calculate buildings needed (round up)
  const buildingCount = Math.ceil(targetRate / effectiveOutput)

  // Calculate actual output
  const actualOutput = effectiveOutput * buildingCount

  // Calculate efficiency (how close to target)
  const efficiency = (targetRate / actualOutput) * 100

  return {
    buildingCount,
    actualOutput,
    efficiency
  }
}

/**
 * Calculate power consumption for a production building
 * Formula: BasePower × (ClockSpeed/100)^1.321928 × (1 + SlotsUsed/MaxSlots)²
 */
export function calculatePower(
  basePower: number,
  clockSpeed: number,        // 1-250%
  somersloopsUsed: number,
  maxSomersloopSlots: number
): number {
  // Clock speed multiplier (exponential for production buildings)
  const clockMultiplier = Math.pow(clockSpeed / 100, OVERCLOCK_EXPONENT)

  // Somersloop multiplier (quadratic)
  const somersloopRatio = maxSomersloopSlots > 0 ? somersloopsUsed / maxSomersloopSlots : 0
  const somersloopMultiplier = Math.pow(1 + somersloopRatio, 2)

  return basePower * clockMultiplier * somersloopMultiplier
}

/**
 * Calculate power consumption for generators (linear scaling)
 */
export function calculateGeneratorPower(
  basePower: number,
  clockSpeed: number
): number {
  return basePower * (clockSpeed / 100)
}

/**
 * Calculate miner output based on node purity and clock speed
 * Formula: Rate = PurityMod × (ClockSpeed/100) × BaseRate
 */
export function calculateMinerOutput(
  baseRate: number,    // base items/min (60 for Mk.1, 120 for Mk.2, 240 for Mk.3)
  purityModifier: number,  // 0.5 (impure), 1.0 (normal), 2.0 (pure)
  clockSpeed: number = 100
): number {
  return baseRate * purityModifier * (clockSpeed / 100)
}

/**
 * Calculate power shards needed for a given clock speed
 */
export function getPowerShardsNeeded(clockSpeed: number): number {
  if (clockSpeed <= 100) return 0
  return Math.ceil((clockSpeed - 100) / 50)
}

/**
 * Calculate maximum clock speed with given power shards
 */
export function getMaxClockSpeed(powerShards: number): number {
  return Math.min(250, 100 + (powerShards * 50))
}

/**
 * Format power value for display
 */
export function formatPower(power: number): string {
  if (power >= 1000) {
    return `${(power / 1000).toFixed(2)} GW`
  }
  return `${power.toFixed(1)} MW`
}

/**
 * Format rate value for display
 */
export function formatRate(rate: number): string {
  if (rate >= 1000) {
    return `${(rate / 1000).toFixed(2)}k/min`
  }
  return `${rate.toFixed(1)}/min`
}

/**
 * Overclock reference table data
 */
export const OVERCLOCK_TABLE = [
  { clockSpeed: 50, powerMultiplier: 0.40 },
  { clockSpeed: 75, powerMultiplier: 0.66 },
  { clockSpeed: 100, powerMultiplier: 1.00 },
  { clockSpeed: 125, powerMultiplier: 1.37 },
  { clockSpeed: 150, powerMultiplier: 1.71 },
  { clockSpeed: 175, powerMultiplier: 2.08 },
  { clockSpeed: 200, powerMultiplier: 2.50 },
  { clockSpeed: 225, powerMultiplier: 2.91 },
  { clockSpeed: 250, powerMultiplier: 3.36 }
]

/**
 * Calculate power multiplier for a given clock speed
 */
export function getPowerMultiplier(clockSpeed: number): number {
  return Math.pow(clockSpeed / 100, OVERCLOCK_EXPONENT)
}
