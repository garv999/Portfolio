import { lazy, Suspense } from 'react';
import { Home } from './components/Home';
import { ThemeToggle } from './components/ThemeToggle';
import { CommandMenu } from './effects/CommandMenu';
import { useRoute, useTheme } from './hooks';

// project pages are a separate file, fetched only when someone opens a project
const ProjectPage = lazy(() => import('./components/ProjectPage').then((m) => ({ default: m.ProjectPage })));

export default function App() {
  const { theme, toggle } = useTheme();
  const route = useRoute();

  return (
    <>
      <ThemeToggle theme={theme} onToggle={toggle} />
      <CommandMenu theme={theme} onToggleTheme={toggle} />
      {route.page === 'project' ? <Suspense fallback={null}><ProjectPage slug={route.slug} /></Suspense> : <Home />}
    </>
  );
}
