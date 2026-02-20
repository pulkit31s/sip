// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard/Dashboard';
import InventoryManagement from './pages/InventoryManagement/InventoryManagement';
import DemandAnalysis from './pages/DemandAnalysis/DemandAnalysis.jsx';
import SupplierPerformance from './pages/SupplierPerformance/SupplierPerformance.jsx';
import DynamicPricing from './pages/DynamicPricing/DynamicPricing.jsx';
import LoyaltyProgram from './pages/LoyaltyProgram/LoyaltyProgram.jsx'
import Profile from './pages/Profile/Profile.jsx';
import Login from './pages/Auth/Login.jsx';
import Signup from './pages/Auth/Signup.jsx';
import './App.css';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#6d6bff',
      light: '#8b89ff',
      dark: '#4d4abf',
    },
    secondary: {
      main: '#21d07a',
      light: '#54e19b',
      dark: '#169657',
    },
    background: {
      default: '#0f0e1c',
      paper: '#17152b',
    },
    text: {
      primary: '#eef1ff',
      secondary: '#9aa0c3',
    },
    divider: 'rgba(120, 120, 160, 0.18)',
  },
  typography: {
    fontFamily: "'Space Grotesk', 'Segoe UI', sans-serif",
  },
  shape: {
    borderRadius: 14,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#f5f7fb',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: '1px solid rgba(120, 120, 160, 0.18)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 12,
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="inventory" element={<InventoryManagement />} />
            <Route path="demand" element={<DemandAnalysis/>}/>
            <Route path="suppliers" element={<SupplierPerformance/>}/>
            <Route path="pricing" element={<DynamicPricing/>}/>
            <Route path="loyalty" element={<LoyaltyProgram/>}/>
            <Route path="profile" element={<Profile />} />
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
