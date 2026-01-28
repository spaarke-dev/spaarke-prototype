import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { makeStyles } from '@fluentui/react-components';
import { AppHeader } from '@/components/AppHeader';
import { NavRail } from '@/components/NavRail';
import { SidePaneArea } from '@/panes/SidePaneArea';
import { PaneProvider } from './PaneContext';
import { DialogProvider } from './DialogContext';
import { EditContactDialog } from '@/dialogs/EditContactDialog';
import { MattersModule } from '@/modules/matters';
import { ProjectsModule } from '@/modules/projects';
import { DocumentsModule } from '@/modules/documents';
import { BudgetsModule } from '@/modules/budgets';
import { InvoicesModule } from '@/modules/invoices';
import { ExperimentsHubPage } from '@/experiments/ExperimentsHubPage';
import { TabNavigationVariant } from '../../projects/2025-01-corporate-legal-home/src/TabNavigationVariant';

const useStyles = makeStyles({
  shell: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    overflow: 'hidden',
  },
  body: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
  },
  main: {
    flex: 1,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
});

function App() {
  const styles = useStyles();

  return (
    <DialogProvider>
      <PaneProvider>
        <div className={styles.shell}>
          <AppHeader />
          <div className={styles.body}>
            <NavRail />
            <main className={styles.main}>
              <Routes>
                <Route path="/" element={<TabNavigationVariant />} />
                <Route path="/matters/*" element={<MattersModule />} />
                <Route path="/projects/*" element={<ProjectsModule />} />
                <Route path="/documents/*" element={<DocumentsModule />} />
                <Route path="/budgets/*" element={<BudgetsModule />} />
                <Route path="/invoices/*" element={<InvoicesModule />} />
                {/* Experiments Hub - NOT in nav rail, access via /__experiments */}
                <Route path="/__experiments" element={<ExperimentsHubPage />} />
              </Routes>
            </main>
            <SidePaneArea />
          </div>
        </div>
        <EditContactDialog />
      </PaneProvider>
    </DialogProvider>
  );
}

export default App;
