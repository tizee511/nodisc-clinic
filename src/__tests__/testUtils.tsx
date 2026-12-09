import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import { DataStoreProvider } from '../context/DataStoreContext';
import { LanguageProvider } from '../context/LanguageContext';
import { ClinicProvider } from '../context/ClinicContext';

interface WrapperProps {
  children: React.ReactNode;
  initialEntries?: string[];
  routePath?: string;
}

export const AllProviders: React.FC<WrapperProps> = ({
  children,
  initialEntries = ['/'],
  routePath,
}) => {
  return (
    <ThemeProvider>
      <DataStoreProvider>
        <LanguageProvider>
          <ClinicProvider>
            <MemoryRouter initialEntries={initialEntries}>
              {routePath ? (
                <Routes>
                  <Route path={routePath} element={children} />
                </Routes>
              ) : (
                children
              )}
            </MemoryRouter>
          </ClinicProvider>
        </LanguageProvider>
      </DataStoreProvider>
    </ThemeProvider>
  );
};
