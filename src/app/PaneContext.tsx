import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import type { SidePane, PaneManagerState } from '@/types';

interface PaneContextType extends PaneManagerState {
  openPane: (pane: SidePane) => void;
  closePane: (id: string) => void;
  setActivePane: (id: string | null) => void;
  closeAllPanes: () => void;
}

const PaneContext = createContext<PaneContextType | null>(null);

export function PaneProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PaneManagerState>({
    panes: [],
    activePane: null,
  });

  const openPane = useCallback((pane: SidePane) => {
    setState((prev) => {
      const existingIndex = prev.panes.findIndex((p) => p.id === pane.id);
      if (existingIndex >= 0) {
        // Pane already exists, just make it active
        return { ...prev, activePane: pane.id };
      }
      // Add new pane and make it active
      return {
        panes: [...prev.panes, pane],
        activePane: pane.id,
      };
    });
  }, []);

  const closePane = useCallback((id: string) => {
    setState((prev) => {
      const newPanes = prev.panes.filter((p) => p.id !== id);
      let newActive = prev.activePane;
      if (prev.activePane === id) {
        // If closing active pane, activate the last one or null
        newActive = newPanes.length > 0 ? newPanes[newPanes.length - 1].id : null;
      }
      return { panes: newPanes, activePane: newActive };
    });
  }, []);

  const setActivePane = useCallback((id: string | null) => {
    setState((prev) => ({ ...prev, activePane: id }));
  }, []);

  const closeAllPanes = useCallback(() => {
    setState({ panes: [], activePane: null });
  }, []);

  return (
    <PaneContext.Provider
      value={{
        ...state,
        openPane,
        closePane,
        setActivePane,
        closeAllPanes,
      }}
    >
      {children}
    </PaneContext.Provider>
  );
}

export function usePaneManager() {
  const context = useContext(PaneContext);
  if (!context) {
    throw new Error('usePaneManager must be used within a PaneProvider');
  }
  return context;
}
