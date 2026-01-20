import { useState } from 'react'
import { useGameDataStore } from '../../stores/game-data'
import { PURITY_MODIFIERS } from '@shared/types/game-data'

type ReferenceTab = 'conveyors' | 'miners' | 'power' | 'tiers'

function ReferenceGuide(): JSX.Element {
  const { conveyors, miners, pipelines, buildings } = useGameDataStore()
  const [activeTab, setActiveTab] = useState<ReferenceTab>('conveyors')

  const tabs = [
    { id: 'conveyors' as const, label: 'Logistics' },
    { id: 'miners' as const, label: 'Extraction' },
    { id: 'power' as const, label: 'Power' },
    { id: 'tiers' as const, label: 'Tiers' }
  ]

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-2">Reference Guide</h1>
      <p className="text-gray-400 mb-6">
        Quick reference for game mechanics, throughput limits, and progression.
      </p>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-orange-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'conveyors' && <ConveyorsTab conveyors={conveyors} pipelines={pipelines} />}
      {activeTab === 'miners' && <MinersTab miners={miners} />}
      {activeTab === 'power' && <PowerTab buildings={buildings} />}
      {activeTab === 'tiers' && <TiersTab />}
    </div>
  )
}

function ConveyorsTab({ conveyors, pipelines }: { conveyors: any[]; pipelines: any[] }) {
  return (
    <div className="space-y-6">
      {/* Conveyor Belts */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Conveyor Belts</h2>
        <table className="w-full">
          <thead>
            <tr className="text-gray-400 border-b border-gray-700">
              <th className="text-left py-3">Mark</th>
              <th className="text-right py-3">Throughput</th>
              <th className="text-right py-3">Unlock Tier</th>
            </tr>
          </thead>
          <tbody>
            {conveyors.map((belt) => (
              <tr key={belt.mark} className="border-b border-gray-700">
                <td className="py-3 text-white font-medium">Conveyor Belt Mk.{belt.mark}</td>
                <td className="py-3 text-right text-orange-400">{belt.throughput}/min</td>
                <td className="py-3 text-right text-gray-400">Tier {belt.unlockTier}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pipelines */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Pipelines</h2>
        <table className="w-full">
          <thead>
            <tr className="text-gray-400 border-b border-gray-700">
              <th className="text-left py-3">Mark</th>
              <th className="text-right py-3">Throughput</th>
              <th className="text-right py-3">Unlock Tier</th>
            </tr>
          </thead>
          <tbody>
            {pipelines.map((pipe) => (
              <tr key={pipe.mark} className="border-b border-gray-700">
                <td className="py-3 text-white font-medium">Pipeline Mk.{pipe.mark}</td>
                <td className="py-3 text-right text-blue-400">{pipe.throughput} m³/min</td>
                <td className="py-3 text-right text-gray-400">Tier {pipe.unlockTier}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tips */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Logistics Tips</h2>
        <ul className="space-y-3 text-gray-300">
          <li className="flex gap-2">
            <span className="text-orange-400">•</span>
            Mk.6 belts (1200/min) can handle a fully overclocked Mk.3 miner on a pure node
          </li>
          <li className="flex gap-2">
            <span className="text-orange-400">•</span>
            Fluids flow best downhill - build refineries with outputs at the bottom
          </li>
          <li className="flex gap-2">
            <span className="text-orange-400">•</span>
            Pipeline pumps add 20m of head lift and consume 4 MW each
          </li>
          <li className="flex gap-2">
            <span className="text-orange-400">•</span>
            Manifolds are simpler but take time to fill; load balancers distribute evenly
          </li>
        </ul>
      </div>
    </div>
  )
}

function MinersTab({ miners }: { miners: any[] }) {
  const clockSpeeds = [50, 100, 150, 200, 250]

  return (
    <div className="space-y-6">
      {/* Miner Rates */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Miner Extraction Rates</h2>
        <p className="text-sm text-gray-400 mb-4">
          Formula: Rate = Purity × (Clock/100) × BaseRate
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-700">
                <th className="text-left py-3">Miner</th>
                <th className="text-right py-3">Impure (×0.5)</th>
                <th className="text-right py-3">Normal (×1.0)</th>
                <th className="text-right py-3">Pure (×2.0)</th>
                <th className="text-right py-3">Power</th>
              </tr>
            </thead>
            <tbody>
              {miners.map((miner) => (
                <tr key={miner.id} className="border-b border-gray-700">
                  <td className="py-3 text-white font-medium">{miner.name}</td>
                  <td className="py-3 text-right text-red-400">
                    {miner.baseRate * PURITY_MODIFIERS.impure}/min
                  </td>
                  <td className="py-3 text-right text-yellow-400">
                    {miner.baseRate * PURITY_MODIFIERS.normal}/min
                  </td>
                  <td className="py-3 text-right text-green-400">
                    {miner.baseRate * PURITY_MODIFIERS.pure}/min
                  </td>
                  <td className="py-3 text-right text-gray-400">{miner.basePower} MW</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Overclock Table */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Overclocked Miner Output (Pure Node)</h2>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-700">
                <th className="text-left py-3">Miner</th>
                {clockSpeeds.map((speed) => (
                  <th key={speed} className="text-right py-3">{speed}%</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {miners.map((miner) => (
                <tr key={miner.id} className="border-b border-gray-700">
                  <td className="py-3 text-white font-medium">{miner.name}</td>
                  {clockSpeeds.map((speed) => (
                    <td key={speed} className="py-3 text-right text-green-400">
                      {(miner.baseRate * PURITY_MODIFIERS.pure * (speed / 100)).toFixed(0)}/min
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Extraction Tips</h2>
        <ul className="space-y-3 text-gray-300">
          <li className="flex gap-2">
            <span className="text-orange-400">•</span>
            Resource nodes are permanent and don't deplete
          </li>
          <li className="flex gap-2">
            <span className="text-orange-400">•</span>
            Power Shards are best used on miners to maximize ore extraction per node
          </li>
          <li className="flex gap-2">
            <span className="text-orange-400">•</span>
            A Mk.3 miner at 250% on a pure node = 1200/min (fills a Mk.6 belt)
          </li>
          <li className="flex gap-2">
            <span className="text-orange-400">•</span>
            Water Extractors output 120 m³/min (overclockable)
          </li>
        </ul>
      </div>
    </div>
  )
}

function PowerTab({ buildings }: { buildings: Map<string, any> }) {
  const generators = Array.from(buildings.values())
    .filter((b) => b.category === 'power-generation')
    .sort((a, b) => Math.abs(b.powerConsumption) - Math.abs(a.powerConsumption))

  const productionBuildings = Array.from(buildings.values())
    .filter((b) => b.category === 'production')
    .sort((a, b) => a.powerConsumption - b.powerConsumption)

  return (
    <div className="space-y-6">
      {/* Generators */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Power Generators</h2>
        <table className="w-full">
          <thead>
            <tr className="text-gray-400 border-b border-gray-700">
              <th className="text-left py-3">Generator</th>
              <th className="text-right py-3">Output</th>
              <th className="text-right py-3">Unlock Tier</th>
            </tr>
          </thead>
          <tbody>
            {generators.map((gen) => (
              <tr key={gen.id} className="border-b border-gray-700">
                <td className="py-3 text-white font-medium">{gen.name}</td>
                <td className="py-3 text-right text-green-400">
                  {Math.abs(gen.powerConsumption)} MW
                </td>
                <td className="py-3 text-right text-gray-400">Tier {gen.unlockTier}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Production Buildings */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Production Buildings</h2>
        <table className="w-full">
          <thead>
            <tr className="text-gray-400 border-b border-gray-700">
              <th className="text-left py-3">Building</th>
              <th className="text-right py-3">Power</th>
              <th className="text-right py-3">Somersloops</th>
              <th className="text-right py-3">Unlock Tier</th>
            </tr>
          </thead>
          <tbody>
            {productionBuildings.map((building) => (
              <tr key={building.id} className="border-b border-gray-700">
                <td className="py-3 text-white font-medium">{building.name}</td>
                <td className="py-3 text-right text-yellow-400">{building.powerConsumption} MW</td>
                <td className="py-3 text-right text-purple-400">{building.somersloopSlots}</td>
                <td className="py-3 text-right text-gray-400">Tier {building.unlockTier}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Power Tips */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Power Tips</h2>
        <ul className="space-y-3 text-gray-300">
          <li className="flex gap-2">
            <span className="text-orange-400">•</span>
            Power Storage holds 100 MWh - useful for buffering fluctuations
          </li>
          <li className="flex gap-2">
            <span className="text-orange-400">•</span>
            Nuclear Power Plants produce 2500 MW but require complex fuel chains
          </li>
          <li className="flex gap-2">
            <span className="text-orange-400">•</span>
            Ficsonium fuel rods (Tier 9) allow nuclear power without waste
          </li>
          <li className="flex gap-2">
            <span className="text-orange-400">•</span>
            Underclocking to 50% uses ~40% power - save power with more buildings
          </li>
        </ul>
      </div>
    </div>
  )
}

function TiersTab() {
  const tiers = [
    {
      tier: 0,
      name: 'Onboarding',
      key: 'HUB Upgrades, Portable Miner, Basic tools',
      unlocks: ['HUB', 'Miner Mk.1', 'Smelter', 'Constructor']
    },
    {
      tier: 1,
      name: 'Base Building',
      key: 'Foundations, Logistics basics',
      unlocks: ['Foundations', 'Conveyor Belts Mk.1', 'Biomass Burner']
    },
    {
      tier: 2,
      name: 'Logistics',
      key: 'Splitters, Mergers, Assembler',
      unlocks: ['Assembler', 'Conveyor Mk.2', 'Copper Sheet', 'Rotor']
    },
    {
      tier: 3,
      name: 'Coal Power',
      key: 'Coal Generator, Steel',
      unlocks: ['Coal Generator', 'Foundry', 'Steel', 'Water Extractor']
    },
    {
      tier: 4,
      name: 'Advanced Steel',
      key: 'Miner Mk.2, Hypertube',
      unlocks: ['Miner Mk.2', 'Conveyor Mk.3', 'Hypertube', 'Stator', 'Motor']
    },
    {
      tier: 5,
      name: 'Oil Processing',
      key: 'Oil, Plastics, Manufacturer',
      unlocks: ['Refinery', 'Manufacturer', 'Plastic', 'Rubber', 'Fuel Generator']
    },
    {
      tier: 6,
      name: 'Industrial Manufacturing',
      key: 'Trains, Heavy parts',
      unlocks: ['Trains', 'Heavy Modular Frame', 'Computer']
    },
    {
      tier: 7,
      name: 'Bauxite Refinement',
      key: 'Aluminum, Blender',
      unlocks: ['Blender', 'Aluminum', 'Supercomputer', 'Conveyor Mk.5']
    },
    {
      tier: 8,
      name: 'Nuclear Power',
      key: 'Nuclear, Particle Accelerator',
      unlocks: ['Nuclear Power Plant', 'Particle Accelerator', 'Miner Mk.3', 'Conveyor Mk.6']
    },
    {
      tier: 9,
      name: 'Peak Efficiency',
      key: 'Ficsonium, Quantum tech',
      unlocks: ['Quantum Encoder', 'Ficsonium', 'Nuclear Pasta']
    }
  ]

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Progression Tiers</h2>

        <div className="space-y-4">
          {tiers.map((tier) => (
            <div key={tier.tier} className="p-4 bg-gray-700 rounded-lg">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 flex items-center justify-center bg-orange-600 text-white font-bold rounded">
                  {tier.tier}
                </span>
                <div>
                  <div className="font-medium text-white">{tier.name}</div>
                  <div className="text-sm text-gray-400">{tier.key}</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {tier.unlocks.map((unlock) => (
                  <span
                    key={unlock}
                    className="px-2 py-1 bg-gray-600 text-gray-300 text-sm rounded"
                  >
                    {unlock}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Space Elevator */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Space Elevator Phases</h2>

        <div className="space-y-4">
          {[
            { phase: 1, unlocks: 'Tiers 3-4', parts: '50 Smart Plating' },
            { phase: 2, unlocks: 'Tiers 5-6', parts: '500 Smart Plating, 500 Versatile Framework, 100 Automated Wiring' },
            { phase: 3, unlocks: 'Tier 7', parts: '2500 Versatile Framework, 500 Modular Engine, 100 Adaptive Control Unit' },
            { phase: 4, unlocks: 'Tiers 8-9', parts: '4000 Assembly Director, 4000 Magnetic Field Generator, 1000 Nuclear Pasta, 1000 Thermal Propulsion Rocket' },
            { phase: 5, unlocks: 'Ending', parts: 'Final launch sequence' }
          ].map((phase) => (
            <div key={phase.phase} className="p-4 bg-gray-700 rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium text-white">Phase {phase.phase}</div>
                  <div className="text-sm text-orange-400">Unlocks: {phase.unlocks}</div>
                </div>
              </div>
              <div className="text-sm text-gray-400 mt-2">{phase.parts}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ReferenceGuide
