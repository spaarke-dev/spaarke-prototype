import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface DialogState {
  dialogId: string | null;
  data?: Record<string, unknown>;
}

interface DialogContextType {
  dialogId: string | null;
  dialogData?: Record<string, unknown>;
  openDialog: (id: string, data?: Record<string, unknown>) => void;
  closeDialog: () => void;
}

const DialogContext = createContext<DialogContextType | null>(null);

export function DialogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DialogState>({
    dialogId: null,
    data: undefined,
  });

  const openDialog = useCallback((id: string, data?: Record<string, unknown>) => {
    setState({ dialogId: id, data });
  }, []);

  const closeDialog = useCallback(() => {
    setState({ dialogId: null, data: undefined });
  }, []);

  return (
    <DialogContext.Provider
      value={{
        dialogId: state.dialogId,
        dialogData: state.data,
        openDialog,
        closeDialog,
      }}
    >
      {children}
    </DialogContext.Provider>
  );
}

export function useDialogManager() {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error('useDialogManager must be used within a DialogProvider');
  }
  return context;
}
