import { useState } from 'react'
import RecipeBrowser from './features/browser/RecipeBrowser'
import BuildingCalculator from './features/calculator/BuildingCalculator'
import ProductionCalculator from './features/calculator/ProductionCalculator'
import PowerCalculator from './features/power/PowerCalculator'
import LayoutGuide from './features/layouts/LayoutGuide'
import ReferenceGuide from './features/reference/ReferenceGuide'

type Tab = 'browser' | 'building-calc' | 'production-calc' | 'power-calc' | 'layouts' | 'reference'

const tabs: { id: Tab; label: string; icon: string }[] = [
  { id: 'browser', label: 'Recipe Browser', icon: '📖' },
  { id: 'building-calc', label: 'Building Calculator', icon: '🏭' },
  { id: 'production-calc', label: 'Production Calculator', icon: '⚙️' },
  { id: 'power-calc', label: 'Power Calculator', icon: '⚡' },
  { id: 'layouts', label: 'Layout Guide', icon: '🗺️' },
  { id: 'reference', label: 'Reference Guide', icon: '📊' }
]

function App(): JSX.Element {
  const [activeTab, setActiveTab] = useState<Tab>('browser')

  const renderContent = () => {
    switch (activeTab) {
      case 'browser':
        return <RecipeBrowser />
      case 'building-calc':
        return <BuildingCalculator />
      case 'production-calc':
        return <ProductionCalculator />
      case 'power-calc':
        return <PowerCalculator />
      case 'layouts':
        return <LayoutGuide />
      case 'reference':
        return <ReferenceGuide />
      default:
        return <RecipeBrowser />
    }
  }

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col">
        {/* Logo */}
        <div className="p-4 border-b border-gray-700">
          <h1 className="text-xl font-bold text-orange-500">Satisfactory</h1>
          <p className="text-sm text-gray-400">Companion</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === tab.id
                  ? 'bg-orange-600 text-white'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
            >
              <span className="text-lg">{tab.icon}</span>
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-700 text-xs text-gray-500">
          <p>v1.0.0</p>
          <p>Game Data: Satisfactory 1.0</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {renderContent()}
      </main>
    </div>
  )
}

export default App
