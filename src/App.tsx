import { useState } from 'react';
import { LayoutDashboard, Building2 } from 'lucide-react';
import ManagerDashboard from './components/ManagerDashboard';
import PropertyPage from './components/PropertyPage';

type View = 'dashboard' | 'property';

function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedProperty, setSelectedProperty] = useState('2B N1 A - 29 Shoreditch Heights');

  const viewProperty = (propertyName: string) => {
    setSelectedProperty(propertyName);
    setCurrentView('property');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center py-3 sm:py-0 sm:h-16 gap-3 sm:gap-0">
            <div className="flex items-center gap-2 sm:gap-3">
              <Building2 className="w-6 h-6 sm:w-8 sm:h-8 text-green-800" />
              <span className="text-xl sm:text-2xl font-bold text-gray-900">Flex Living</span>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg transition-colors flex-1 sm:flex-initial text-sm sm:text-base ${
                  currentView === 'dashboard'
                    ? 'bg-green-800 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden sm:inline">Manager Dashboard</span>
                <span className="sm:hidden">Dashboard</span>
              </button>
              <button
                onClick={() => setCurrentView('property')}
                className={`flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg transition-colors flex-1 sm:flex-initial text-sm sm:text-base ${
                  currentView === 'property'
                    ? 'bg-green-800 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span className="hidden sm:inline">Property View</span>
                <span className="sm:hidden">Property</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {currentView === 'dashboard' ? (
        <ManagerDashboard />
      ) : (
        <PropertyPage propertyName={selectedProperty} />
      )}
    </div>
  );
}

export default App;
