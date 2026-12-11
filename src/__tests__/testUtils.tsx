import React, { useEffect } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import { DataStoreProvider, useDataStore } from '../context/DataStoreContext';
import { AdminErpProvider } from '../context/AdminErpContext';
import { LanguageProvider } from '../context/LanguageContext';
import { ClinicProvider } from '../context/ClinicContext';
import { StoreUIProvider } from '../context/StoreUIContext';
import { RoleId } from '../types/clinic';

interface WrapperProps {
  children: React.ReactNode;
  initialEntries?: string[];
  routePath?: string;
  adminRole?: RoleId;
}

const AdminRoleSetter: React.FC<{ role?: RoleId; children: React.ReactNode }> = ({
  role,
  children,
}) => {
  const { currentUser, users, loginWithUser } = useDataStore();

  useEffect(() => {
    if (!role) return;
    if (currentUser?.roleId === role) return;
    const match = users.find((u) => u.roleId === role);
    if (match) loginWithUser(match.id);
  }, [role, currentUser, users, loginWithUser]);

  if (role && currentUser?.roleId !== role) {
    return null;
  }

  return <>{children}</>;
};

export const AllProviders: React.FC<WrapperProps> = ({
  children,
  initialEntries = ['/'],
  routePath,
  adminRole,
}) => {
  return (
    <ThemeProvider>
      <DataStoreProvider>
        <AdminErpProvider>
          <LanguageProvider>
            <ClinicProvider>
              <StoreUIProvider>
                <MemoryRouter initialEntries={initialEntries}>
                  <AdminRoleSetter role={adminRole}>
                    {routePath ? (
                      <Routes>
                        <Route path={routePath} element={children} />
                      </Routes>
                    ) : (
                      children
                    )}
                  </AdminRoleSetter>
                </MemoryRouter>
              </StoreUIProvider>
            </ClinicProvider>
          </LanguageProvider>
        </AdminErpProvider>
      </DataStoreProvider>
    </ThemeProvider>
  );
};
