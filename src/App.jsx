import { useState } from 'react';
import Introduction from './components/Introduction';
import Assumptions from './components/Assumptions';
import Rotation1 from './components/rotation1';
import Rotation2 from './components/Rotation2';
import Cost from './components/Cost';
import Yield from './components/Yield';
import Comparison from './components/Comparison';
import Graphs from './components/Graphs';
import EditableCellsProvider from './context/EditableCellsProvider.jsx';

// Context Providers


// Importing the css file for the style of the app
import './App.css';
//import Yield from './components/Yield';

// Creating an app function that can be imported and used in the main file
function App() {
  // State to track which page is active
  const [activeTab, setActiveTab] = useState('Introduction');

  const tabOptions = [
    { value: 'Introduction', label: 'Introduction' },
    { value: 'Assumptions', label: 'Assumption' },
    { value: 'Rotation1', label: 'Rotation 1' },
    { value: 'Rotation2', label: 'Rotation 2' },
    { value: 'Cost', label: 'Cost' },
    { value: 'Yield', label: 'Yield' },
    { value: 'Comparison', label: 'Comparison' },
    { value: 'Graphs', label: 'Graphs' }
  ];

  // Function to render the selected component based on activeTab
  const renderContent = () => {
    switch (activeTab) {
      case 'Introduction':
        return <Introduction />;
      case 'Assumptions':
        return <Assumptions />;
      case 'Cost':
        return <Cost/>; 
      case 'Yield':
        return <Yield/>; 
      case 'Comparison':
        return <Comparison/>; 
      case 'Graphs':
        return <Graphs/>; 
      default:
        return <div><Introduction /></div>; 
    }
  };

  const isRotationPage = activeTab === 'Rotation1' || activeTab === 'Rotation2';

  // The HTML/JSX code defining the layout, navigation, and page wrapper hooks
  return (
    // Nested global providers safely preserve and share data across all tabs instantly

    <EditableCellsProvider>
      <div className="app-shell" style={{ alignItems: 'center' }}>
          <nav className="app-nav">
            <select
              className="mobile-tab-select"
              value={activeTab}
              onChange={(event) => setActiveTab(event.target.value)}
              aria-label="Select page"
            >
              {tabOptions.map((tab) => (
                <option key={tab.value} value={tab.value}>{tab.label}</option>
              ))}
            </select>

            <div className="desktop-nav">
              {tabOptions.map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => setActiveTab(tab.value)}
                  className={activeTab === tab.value ? 'active' : ''}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </nav>
          <div className="tab-content">
            <div hidden={activeTab !== 'Rotation1'}>
              <Rotation1 />
            </div>
            <div hidden={activeTab !== 'Rotation2'}>
              <Rotation2 />
            </div>
            {!isRotationPage && renderContent()}
          </div>
      </div>
    </EditableCellsProvider>

  );
}

// Export for this to be used in the main file
export default App;
