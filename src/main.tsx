import React from 'react';
import ReactDOM from 'react-dom/client';
import { FluentProvider } from '@fluentui/react-components';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, useTheme } from './app/ThemeContext';
import App from './app/App';
import './styles/global.css';

function ThemedApp() {
  const { theme } = useTheme();

  return (
    <FluentProvider theme={theme}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </FluentProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <ThemedApp />
    </ThemeProvider>
  </React.StrictMode>
);
