import { useState, useMemo } from 'react'
import { useGameDataStore } from '../../stores/game-data'
import { calculatePower, calculateGeneratorPower, OVERCLOCK_TABLE, formatPower } from '../calculator/utils/calculator-utils'
import type { Building } from '@shared/types/game-data'
import { OVERCLOCK_EXPONENT } from '@shared/types/game-data'

interface PowerEntry {
  id: string
  buildingId: string
  count: number
  clockSpeed: number
  somersloops: number
}

function PowerCalculator(): JSX.Element {
  const { buildings } = useGameDataStore()
  const [entries, setEntries] = useState<PowerEntry[]>([])
  const [selectedBuilding, setSelectedBuilding] = useState<string>('')

  const productionBuildings = useMemo(() => {
    return Array.from(buildings.values())
      .filter((b) => b.category === 'production' || b.category === 'extraction')
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [buildings])

  const addEntry = () => {
    if (!selectedBuilding) return

    const newEntry: PowerEntry = {
      id: Date.now().toString(),
      buildingId: selectedBuilding,
      count: 1,
      clockSpeed: 100,
      somersloops: 0
    }

    setEntries([...entries, newEntry])
    setSelectedBuilding('')
  }

  const updateEntry = (id: string, field: keyof PowerEntry, value: number | string) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry
      )
    )
  }

  const removeEntry = (id: string) => {
    setEntries(entries.filter((entry) => entry.id !== id))
  }

  const calculations = useMemo(() => {
    return entries.map((entry) => {
      const building = buildings.get(entry.buildingId)
      if (!building) return { ...entry, power: 0, building: null }

      const isGenerator = building.category === 'power-generation'
      const basePower = Math.abs(building.powerConsumption)

      let power: number
      if (isGenerator) {
        power = calculateGeneratorPower(basePower, entry.clockSpeed) * entry.count
      } else {
        power = calculatePower(
          basePower,
          entry.clockSpeed,
          entry.somersloops,
          building.somersloopSlots
        ) * entry.count
      }

      return {
        ...entry,
        power,
        building
      }
    })
  }, [entries, buildings])

  const totalPower = useMemo(() => {
    return calculations.reduce((sum, calc) => sum + calc.power, 0)
  }, [calculations])

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-2">Power Calculator</h1>
      <p className="text-gray-400 mb-6">
        Calculate power consumption for your factory with overclocking and somersloop support.
      </p>

      {/* Add Building */}
      <div className="bg-gray-800 rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold text-white mb-4">Add Building</h2>

        <div className="flex gap-4">
          <select
            value={selectedBuilding}
            onChange={(e) => setSelectedBuilding(e.target.value)}
            className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-orange-500"
          >
            <option value="">Select a building...</option>
            {productionBuildings.map((building) => (
              <option key={building.id} value={building.id}>
                {building.name} ({building.powerConsumption} MW)
              </option>
            ))}
          </select>

          <button
            onClick={addEntry}
            disabled={!selectedBuilding}
            className="px-6 py-3 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
          >
            Add
          </button>
        </div>
      </div>

      {/* Entries */}
      {entries.length > 0 && (
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">Buildings</h2>

          <div className="space-y-4">
            {calculations.map((calc) => (
              <div
                key={calc.id}
                className="grid grid-cols-12 gap-4 items-center p-4 bg-gray-700 rounded-lg"
              >
                <div className="col-span-3">
                  <div className="font-medium text-white">{calc.building?.name}</div>
                  <div className="text-sm text-gray-400">
                    Base: {calc.building?.powerConsumption} MW
                  </div>
                </div>

                <div className="col-span-2">
                  <label className="block text-xs text-gray-500 mb-1">Count</label>
                  <input
                    type="number"
                    value={calc.count}
                    onChange={(e) =>
                      updateEntry(calc.id, 'count', Math.max(1, parseInt(e.target.value) || 1))
                    }
                    min="1"
                    className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white text-sm"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs text-gray-500 mb-1">Clock %</label>
                  <input
                    type="number"
                    value={calc.clockSpeed}
                    onChange={(e) =>
                      updateEntry(
                        calc.id,
                        'clockSpeed',
                        Math.min(250, Math.max(1, parseInt(e.target.value) || 100))
                      )
                    }
                    min="1"
                    max="250"
                    className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white text-sm"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs text-gray-500 mb-1">Somersloops</label>
                  <input
                    type="number"
                    value={calc.somersloops}
                    onChange={(e) =>
                      updateEntry(
                        calc.id,
                        'somersloops',
                        Math.min(
                          calc.building?.somersloopSlots || 0,
                          Math.max(0, parseInt(e.target.value) || 0)
                        )
                      )
                    }
                    min="0"
                    max={calc.building?.somersloopSlots || 0}
                    className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white text-sm"
                  />
                </div>

                <div className="col-span-2 text-right">
                  <div className="text-yellow-400 font-bold text-lg">
                    {calc.power.toFixed(1)} MW
                  </div>
                </div>

                <div className="col-span-1 text-right">
                  <button
                    onClick={() => removeEntry(calc.id)}
                    className="text-red-400 hover:text-red-300"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Total */}
          <div className="mt-6 pt-6 border-t border-gray-600 flex justify-between items-center">
            <span className="text-lg font-medium text-white">Total Power Consumption</span>
            <span className="text-3xl font-bold text-yellow-500">
              {formatPower(totalPower)}
            </span>
          </div>
        </div>
      )}

      {/* Reference Tables */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Overclock Reference */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Overclock Reference</h2>
          <p className="text-sm text-gray-400 mb-4">
            Power formula: Base × (Clock/100)^{OVERCLOCK_EXPONENT.toFixed(6)}
          </p>

          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-700">
                <th className="text-left py-2">Clock Speed</th>
                <th className="text-right py-2">Power Multiplier</th>
                <th className="text-right py-2">Power Shards</th>
              </tr>
            </thead>
            <tbody>
              {OVERCLOCK_TABLE.map((row) => (
                <tr key={row.clockSpeed} className="border-b border-gray-700">
                  <td className="py-2 text-white">{row.clockSpeed}%</td>
                  <td className="py-2 text-right text-yellow-400">×{row.powerMultiplier.toFixed(2)}</td>
                  <td className="py-2 text-right text-purple-400">
                    {row.clockSpeed > 100 ? Math.ceil((row.clockSpeed - 100) / 50) : 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Somersloop Reference */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Somersloop Reference</h2>
          <p className="text-sm text-gray-400 mb-4">
            Power multiplier: (1 + slots_filled/max_slots)²
          </p>

          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-700">
                <th className="text-left py-2">Fill %</th>
                <th className="text-right py-2">Output Boost</th>
                <th className="text-right py-2">Power Multiplier</th>
              </tr>
            </thead>
            <tbody>
              {[0, 25, 50, 75, 100].map((fill) => (
                <tr key={fill} className="border-b border-gray-700">
                  <td className="py-2 text-white">{fill}%</td>
                  <td className="py-2 text-right text-green-400">+{fill}%</td>
                  <td className="py-2 text-right text-yellow-400">
                    ×{Math.pow(1 + fill / 100, 2).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 p-3 bg-gray-700 rounded-lg text-sm">
            <div className="text-purple-400 font-medium">Max Combined Multiplier</div>
            <div className="text-gray-300 mt-1">
              250% clock + full somersloops = ×{(Math.pow(2.5, OVERCLOCK_EXPONENT) * 4).toFixed(2)} power
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PowerCalculator
