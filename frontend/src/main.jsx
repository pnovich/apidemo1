import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import './i18n';
import { store } from './app/store';
import App from './App';
import { startPerformanceMonitoring } from './performanceMonitoring';

startPerformanceMonitoring();

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#4169e1' },
    secondary: { main: '#ef6f61' },
    background: { default: '#f5f7fb', paper: '#ffffff' },
  },
  shape: { borderRadius: 12 },
  typography: { fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif' },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
      </ThemeProvider>
    </Provider>
  </React.StrictMode>,
);
