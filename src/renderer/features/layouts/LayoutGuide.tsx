import { useState } from 'react'

type LayoutTab = 'distribution' | 'templates' | 'organization' | 'somersloop'

function LayoutGuide(): JSX.Element {
  const [activeTab, setActiveTab] = useState<LayoutTab>('distribution')

  const tabs: { id: LayoutTab; label: string; icon: string }[] = [
    { id: 'distribution', label: 'Distribution', icon: '🔀' },
    { id: 'templates', label: 'Factory Templates', icon: '🏗️' },
    { id: 'organization', label: 'Organization', icon: '📋' },
    { id: 'somersloop', label: 'Somersloop', icon: '🔮' }
  ]

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-2">Layout Guide</h1>
      <p className="text-gray-400 mb-6">
        Modern factory design patterns and templates for 2025/2026
      </p>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-orange-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'distribution' && <DistributionTab />}
      {activeTab === 'templates' && <TemplatesTab />}
      {activeTab === 'organization' && <OrganizationTab />}
      {activeTab === 'somersloop' && <SomersloopTab />}
    </div>
  )
}

function DistributionTab(): JSX.Element {
  return (
    <div className="space-y-6">
      {/* Manifold Design */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Manifold Design</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-gray-400 mb-3">How it Works</h3>
            <p className="text-gray-300 mb-4">
              Single input line with splitters feeding each machine in sequence.
              Items fill first machine, overflow to second, and so on.
            </p>
            <pre className="bg-gray-900 p-4 rounded-lg text-sm text-gray-300 font-mono">
{`Input ─┬─ Machine 1
       ├─ Machine 2
       ├─ Machine 3
       └─ Machine 4`}
            </pre>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-400 mb-3">Pros & Cons</h3>
            <ul className="space-y-2">
              <li className="flex gap-2 text-green-400">
                <span>+</span>
                <span>Simple to build</span>
              </li>
              <li className="flex gap-2 text-green-400">
                <span>+</span>
                <span>Easy to expand</span>
              </li>
              <li className="flex gap-2 text-green-400">
                <span>+</span>
                <span>Compact footprint</span>
              </li>
              <li className="flex gap-2 text-red-400">
                <span>-</span>
                <span>Takes time to reach 100% efficiency</span>
              </li>
              <li className="flex gap-2 text-red-400">
                <span>-</span>
                <span>Last machine fills slowest</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Load Balancer Design */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Load Balancer Design</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-gray-400 mb-3">How it Works</h3>
            <p className="text-gray-300 mb-4">
              Splits input equally across all machines using nested splitters.
              Each machine receives the same amount from the start.
            </p>
            <pre className="bg-gray-900 p-4 rounded-lg text-sm text-gray-300 font-mono">
{`         ┌─ Machine 1
Input ─┬─┤
       │ └─ Machine 2
       └─┬─ Machine 3
         └─ Machine 4`}
            </pre>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-400 mb-3">Pros & Cons</h3>
            <ul className="space-y-2">
              <li className="flex gap-2 text-green-400">
                <span>+</span>
                <span>Instant 100% efficiency</span>
              </li>
              <li className="flex gap-2 text-green-400">
                <span>+</span>
                <span>Perfect distribution</span>
              </li>
              <li className="flex gap-2 text-red-400">
                <span>-</span>
                <span>Complex setup</span>
              </li>
              <li className="flex gap-2 text-red-400">
                <span>-</span>
                <span>Hard to expand</span>
              </li>
              <li className="flex gap-2 text-red-400">
                <span>-</span>
                <span>Takes more space</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Hybrid Approach */}
      <div className="bg-gray-800 rounded-lg p-6 border border-orange-600/50">
        <h2 className="text-xl font-semibold text-orange-400 mb-4">Hybrid Approach (Recommended)</h2>
        <p className="text-gray-300 mb-4">
          Combine manifold input splitting with balanced distribution to downstream machines.
          Best of both worlds for most factory designs.
        </p>
        <div className="bg-gray-700 rounded-lg p-4">
          <p className="text-sm text-gray-400">
            Use manifolds for most production lines with precise load balancers for critical ratios.
          </p>
        </div>
      </div>

      {/* When to Use Each */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">When to Use Each</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-700">
                <th className="text-left py-3 px-4">Scenario</th>
                <th className="text-left py-3 px-4">Recommendation</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-700">
                <td className="py-3 px-4 text-gray-300">Small factory (&lt;10 machines)</td>
                <td className="py-3 px-4 text-orange-400">Manifold</td>
              </tr>
              <tr className="border-b border-gray-700">
                <td className="py-3 px-4 text-gray-300">Exact ratios needed</td>
                <td className="py-3 px-4 text-blue-400">Load Balancer</td>
              </tr>
              <tr className="border-b border-gray-700">
                <td className="py-3 px-4 text-gray-300">Expandable design</td>
                <td className="py-3 px-4 text-orange-400">Manifold or Hybrid</td>
              </tr>
              <tr>
                <td className="py-3 px-4 text-gray-300">Quick setup</td>
                <td className="py-3 px-4 text-orange-400">Manifold</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function TemplatesTab(): JSX.Element {
  const templates = [
    {
      name: 'Iron/Copper Starter',
      platform: '9x5 foundations',
      buildings: '4 Smelters + 5 Constructors',
      tier: 'Tier 1-2',
      description: 'Basic iron/copper processing for plates, rods, and screws',
      color: 'orange'
    },
    {
      name: 'Concrete Production',
      platform: '3x5 foundations',
      buildings: '3 Constructors',
      tier: 'Tier 1',
      description: 'Simple limestone to concrete conversion',
      color: 'gray'
    },
    {
      name: 'Steel Production',
      platform: '8x5 foundations',
      buildings: '3 Foundries + 3-4 Constructors',
      tier: 'Tier 3',
      description: 'Steel ingots, pipes, and beams production',
      color: 'blue'
    },
    {
      name: 'Computer Factory',
      platform: '15x8 foundations',
      buildings: '6 Assemblers + 2 Manufacturers',
      tier: 'Tier 5-6',
      description: 'Full computer production chain',
      color: 'purple'
    },
    {
      name: 'Reinforced Iron Plates',
      platform: '10x6 foundations',
      buildings: '4 Smelters + 5 Constructors + 2 Assemblers',
      tier: 'Tier 2',
      description: 'Multi-stage production for RIPs',
      color: 'yellow'
    },
    {
      name: 'Motor Factory',
      platform: '12x8 foundations',
      buildings: '2 Smelters + 4 Constructors + 2 Assemblers',
      tier: 'Tier 4',
      description: 'Complete motor production line',
      color: 'green'
    }
  ]

  const colorClasses: Record<string, string> = {
    orange: 'border-orange-500/50',
    gray: 'border-gray-500/50',
    blue: 'border-blue-500/50',
    purple: 'border-purple-500/50',
    yellow: 'border-yellow-500/50',
    green: 'border-green-500/50'
  }

  return (
    <div className="space-y-6">
      {/* Factory Size Guide */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Factory Size Guidelines</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { size: 'Small', machines: '1-10', features: 'Direct feeding, simple manifolds', color: 'green' },
            { size: 'Medium', machines: '10-50', features: 'Main bus, balanced splitters', color: 'blue' },
            { size: 'Large', machines: '50-200', features: 'Dedicated lines, train transport', color: 'yellow' },
            { size: 'Mega', machines: '200+', features: 'Distributed factories, drones', color: 'purple' }
          ].map((cat) => (
            <div key={cat.size} className="bg-gray-700 rounded-lg p-4">
              <h3 className="text-white font-medium">{cat.size}</h3>
              <div className={`text-${cat.color}-400 font-bold mt-1`}>{cat.machines} machines</div>
              <p className="text-sm text-gray-400 mt-2">{cat.features}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Starter Templates */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Starter Templates</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((template) => (
            <div
              key={template.name}
              className={`bg-gray-700 rounded-lg p-4 border-l-4 ${colorClasses[template.color]}`}
            >
              <h3 className="text-white font-medium">{template.name}</h3>
              <div className="flex gap-3 mt-2 text-sm">
                <span className="text-blue-400">{template.platform}</span>
                <span className="text-gray-500">|</span>
                <span className="text-orange-400">{template.tier}</span>
              </div>
              <p className="text-gray-400 text-sm mt-2">{template.buildings}</p>
              <p className="text-gray-500 text-xs mt-2">{template.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Platform Tips */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Platform Building Tips</h2>
        <ul className="space-y-3">
          <li className="flex gap-3 text-gray-300">
            <span className="text-orange-400">1.</span>
            <span>Build platforms in multiples of 8m (foundation size) for clean alignment</span>
          </li>
          <li className="flex gap-3 text-gray-300">
            <span className="text-orange-400">2.</span>
            <span>Leave 2-foundation gaps between machine rows for belt routing</span>
          </li>
          <li className="flex gap-3 text-gray-300">
            <span className="text-orange-400">3.</span>
            <span>Use walkways and floor holes for vertical belt routing</span>
          </li>
          <li className="flex gap-3 text-gray-300">
            <span className="text-orange-400">4.</span>
            <span>Stack floors at 4m height intervals for clean pipe/belt runs</span>
          </li>
        </ul>
      </div>
    </div>
  )
}

function OrganizationTab(): JSX.Element {
  const tips = [
    {
      category: 'Location',
      icon: '📍',
      tips: [
        'Build close to resource nodes to minimize transport',
        'Leave expansion space between factories',
        'Consider central locations for intermediate products',
        'Use the map to plan routes before building'
      ]
    },
    {
      category: 'Building Strategy',
      icon: '🏗️',
      tips: [
        'Place machines first, then add belts/pipes',
        'Use vertical stacking with floor holes for conveyors',
        'Separate smelters/refineries from production lines',
        'Build foundations before placing machines'
      ]
    },
    {
      category: 'Efficiency',
      icon: '⚡',
      tips: [
        'Use alternate recipes to reduce input materials',
        'Wait until Tier 7/8 for large-scale builds (better belts)',
        'Underclock to save power (50% clock = 40% power)',
        'Group similar machines for easier power management'
      ]
    },
    {
      category: 'Organization',
      icon: '🏷️',
      tips: [
        'Label everything with signs and colors',
        'Group related production lines together',
        'Create dedicated "mall" areas for consumables',
        'Use color-coded foundations for different item types'
      ]
    },
    {
      category: 'Logistics',
      icon: '🚂',
      tips: [
        'Use trains for long-distance transport (500m+)',
        'Drones are best for high-value, low-volume items',
        'Trucks work well for medium distances with good roads',
        'Belt buses are simplest for short distances'
      ]
    },
    {
      category: 'Fluids',
      icon: '💧',
      tips: [
        'Fluids flow best downhill - plan refineries accordingly',
        'Pipeline pumps add 20m of head lift (4 MW each)',
        'Maximum pipeline throughput is 300 m³/min',
        'Use fluid buffers at production inputs for stability'
      ]
    }
  ]

  return (
    <div className="space-y-6">
      {tips.map((category) => (
        <div key={category.category} className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <span>{category.icon}</span>
            <span>{category.category}</span>
          </h2>
          <ul className="space-y-3">
            {category.tips.map((tip, i) => (
              <li key={i} className="flex gap-3 text-gray-300">
                <span className="text-orange-400">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function SomersloopTab(): JSX.Element {
  return (
    <div className="space-y-6">
      {/* How Somersloops Work */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Somersloop Mechanics</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-gray-400 mb-3">Output Boost</h3>
            <p className="text-gray-300 mb-4">
              Somersloops double output while keeping input the same.
              This effectively duplicates items from nothing!
            </p>
            <div className="bg-gray-700 rounded-lg p-4 space-y-2">
              <p className="text-sm text-gray-400">
                Fill % = (Slots Used / Max Slots) × 100
              </p>
              <p className="text-sm text-gray-400">
                Output Multiplier = 1 + (Fill % / 100)
              </p>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-400 mb-3">Power Cost</h3>
            <p className="text-gray-300 mb-4">
              Power increases quadratically with somersloop fill level.
            </p>
            <div className="bg-gray-700 rounded-lg p-4">
              <p className="text-sm text-yellow-400 font-mono">
                Power Multiplier = (1 + slots/max)²
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Fill % Table */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Somersloop Effects by Fill Level</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-700">
                <th className="text-left py-3 px-4">Fill %</th>
                <th className="text-right py-3 px-4">Output Boost</th>
                <th className="text-right py-3 px-4">Power Multiplier</th>
                <th className="text-right py-3 px-4">Efficiency</th>
              </tr>
            </thead>
            <tbody>
              {[
                { fill: 0, output: 0, power: 1.00, efficiency: '100%' },
                { fill: 25, output: 25, power: 1.56, efficiency: '80%' },
                { fill: 50, output: 50, power: 2.25, efficiency: '67%' },
                { fill: 75, output: 75, power: 3.06, efficiency: '57%' },
                { fill: 100, output: 100, power: 4.00, efficiency: '50%' }
              ].map((row) => (
                <tr key={row.fill} className="border-b border-gray-700">
                  <td className="py-3 px-4 text-white">{row.fill}%</td>
                  <td className="py-3 px-4 text-right text-green-400">+{row.output}%</td>
                  <td className="py-3 px-4 text-right text-yellow-400">×{row.power.toFixed(2)}</td>
                  <td className="py-3 px-4 text-right text-gray-400">{row.efficiency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-gray-500 mt-4">
          Efficiency = Output Boost / Power Multiplier. Lower fill levels are more power-efficient.
        </p>
      </div>

      {/* Best Use Cases */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Best Use Cases</h2>
        <div className="space-y-3">
          <div className="flex gap-3 p-3 bg-gray-700 rounded-lg">
            <span className="text-purple-400">★</span>
            <div>
              <div className="text-white font-medium">Phase Project Parts</div>
              <div className="text-sm text-gray-400">Nuclear Pasta, Thermal Propulsion Rockets, Assembly Director Systems</div>
            </div>
          </div>
          <div className="flex gap-3 p-3 bg-gray-700 rounded-lg">
            <span className="text-purple-400">★</span>
            <div>
              <div className="text-white font-medium">Rare Resource Processing</div>
              <div className="text-sm text-gray-400">SAM, Ficsonium - maximize output from limited inputs</div>
            </div>
          </div>
          <div className="flex gap-3 p-3 bg-gray-700 rounded-lg">
            <span className="text-purple-400">★</span>
            <div>
              <div className="text-white font-medium">Space-Constrained Builds</div>
              <div className="text-sm text-gray-400">When you need more output but can't add more machines</div>
            </div>
          </div>
          <div className="flex gap-3 p-3 bg-yellow-900/30 rounded-lg border border-yellow-600/50">
            <span className="text-yellow-400">⚠</span>
            <div>
              <div className="text-yellow-400 font-medium">Avoid on High-Power Buildings</div>
              <div className="text-sm text-gray-400">Particle Accelerator, Quantum Encoder - power cost is extreme</div>
            </div>
          </div>
        </div>
      </div>

      {/* Slots by Building */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Somersloop Slots by Building</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: 'Smelter', slots: 1 },
            { name: 'Constructor', slots: 1 },
            { name: 'Foundry', slots: 2 },
            { name: 'Assembler', slots: 2 },
            { name: 'Refinery', slots: 2 },
            { name: 'Converter', slots: 2 },
            { name: 'Manufacturer', slots: 4 },
            { name: 'Blender', slots: 4 },
            { name: 'Particle Accelerator', slots: 4 },
            { name: 'Quantum Encoder', slots: 4 },
            { name: 'Packager', slots: 1 },
            { name: 'Miner', slots: 0 }
          ].map((b) => (
            <div key={b.name} className="bg-gray-700 rounded-lg p-3">
              <div className="text-white text-sm">{b.name}</div>
              <div className={`font-bold mt-1 ${b.slots > 0 ? 'text-purple-400' : 'text-gray-500'}`}>
                {b.slots > 0 ? `${b.slots} slot${b.slots > 1 ? 's' : ''}` : 'None'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Combined Effects */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Combined with Overclocking</h2>
        <p className="text-gray-300 mb-4">
          When using both overclocking and somersloops, power multipliers stack:
        </p>
        <div className="bg-gray-700 rounded-lg p-4 font-mono text-sm">
          <p className="text-yellow-400">
            Total Power = Base × (Clock/100)^1.321928 × (1 + slots/max)²
          </p>
        </div>
        <div className="mt-4 p-4 bg-red-900/30 rounded-lg border border-red-600/50">
          <div className="text-red-400 font-medium">Maximum Power Example</div>
          <p className="text-sm text-gray-400 mt-1">
            Constructor (4 MW) at 250% clock + full somersloop:
          </p>
          <p className="text-lg text-red-400 mt-2">
            4 × 3.36 × 4 = <span className="font-bold">53.7 MW</span> (13.4× base)
          </p>
        </div>
      </div>
    </div>
  )
}

export default LayoutGuide
