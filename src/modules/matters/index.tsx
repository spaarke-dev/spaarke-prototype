import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { MattersList } from './MattersList';
import { MatterDetail } from './MatterDetail';

export function MattersModule() {
  return (
    <Routes>
      <Route index element={<MattersList />} />
      <Route path=":id" element={<MatterDetail />} />
    </Routes>
  );
}
