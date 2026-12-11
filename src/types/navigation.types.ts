import React from 'react';
import { PermissionKey } from './clinic';

export type SidebarModuleId =
  | 'executive'
  | 'clinic'
  | 'patients'
  | 'bookings'
  | 'clinicalUnits'
  | 'pharmacy'
  | 'store'
  | 'inventory'
  | 'finance'
  | 'website'
  | 'support'
  | 'reports'
  | 'system';

export type SidebarDomain = 'core' | 'medical' | 'pharmacy' | 'finance' | 'system';

export interface SidebarSubItemConfig {
  id: string;
  to: string;
  labelAr: string;
  labelEn: string;
  perm: PermissionKey;
  badgeCount?: number;
  end?: boolean;
}

export interface SidebarModuleGroupConfig {
  id: SidebarModuleId;
  labelAr: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
  moduleColor: string;
  domain: SidebarDomain;
  items: SidebarSubItemConfig[];
}

export interface SidebarBadgeCounts {
  openTasksCount: number;
  pendingBookingsCount: number;
  failedSmsCount: number;
  newRxCount: number;
  newOrdersCount: number;
  activeDeliveriesCount: number;
  expiryAlertCount: number;
  newInboxCount: number;
}
