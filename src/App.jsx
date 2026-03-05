import { useState } from 'react'
import MainLayout from './components/Layout/MainLayout';
import Teams from './modules/Teams';
import Pools from './modules/Pools';
import Schedule from './modules/Schedule';
import Match from './modules/Match';
import Standings from './modules/Standings';
import PhasesFinales from './modules/PhasesFinales';
import Stats from './modules/Stats';
import Settings from './modules/Settings';
import Dashboard from './modules/Dashboard';
import Finance from './modules/Finance';
import Tickets from './modules/Tickets';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'teams':
        return <Teams />;
      case 'pools':
        return <Pools />;
      case 'schedule':
        return <Schedule />;
      case 'match':
        return <Match />;
      case 'standings':
        return <Standings />;
      case 'phases-finales':
        return <PhasesFinales />;
      case 'stats':
        return <Stats />;
      case 'finance':
        return <Finance />;
      case 'tickets':
        return <Tickets />;
      case 'settings':
        return <Settings />;
      case 'dashboard':
      default:
        // Pass onNavigate if Dashboard needs it to switch tabs (e.g. shortcuts)
        return <Dashboard onNavigate={(tab) => setActiveTab(tab)} />;
    }
  };

  return (
    <MainLayout activeTab={activeTab} onNavigate={setActiveTab}>
      {renderContent()}
    </MainLayout>
  )
}

export default App
