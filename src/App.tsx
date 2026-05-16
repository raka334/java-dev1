import { AppProvider } from './store';
import { ThemeProvider } from './theme';
import { AppContent } from './Layout';

export default function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ThemeProvider>
  );
}
