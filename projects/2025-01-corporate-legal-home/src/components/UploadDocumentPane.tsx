import React from 'react';
import type { SidePaneProps } from '@/types';
import { FileUploadPane } from '../../../2025-01-universal-quick-create-v3/src/components/FileUploadPane';

/**
 * Wrapper for FileUploadPane to work with the SidePane system
 */
export const UploadDocumentPane: React.FC<SidePaneProps> = ({ onClose }) => {
  const handleComplete = () => {
    // After upload completes, close the pane
    onClose();
  };

  return <FileUploadPane onClose={onClose} onComplete={handleComplete} />;
};
