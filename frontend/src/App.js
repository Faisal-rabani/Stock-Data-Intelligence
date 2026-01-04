import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

import Navbar from './components/Navbar';
import EnhancedDashboard from './components/EnhancedDashboard';
import StockDetail from './components/StockDetail';
import Compare from './components/Compare';

function App() {
    return (
        <Router>
            <div className="App">
                <Navbar />
                <div className="container-fluid">
                    <Routes>
                        <Route path="/" element={<EnhancedDashboard />} />
                        <Route path="/stock/:symbol" element={<StockDetail />} />
                        <Route path="/compare" element={<Compare />} />
                    </Routes>
                </div>
            </div>
        </Router>
    );
}

export default App;