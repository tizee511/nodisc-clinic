import React from 'react';
import { AppLayout } from '../layout';

export const AdminLayout: React.FC<{
  titleAr: string;
  titleEn: string;
  children: React.ReactNode;
}> = ({ titleAr, titleEn, children }) => (
  <AppLayout titleAr={titleAr} titleEn={titleEn}>
    {children}
  </AppLayout>
);
