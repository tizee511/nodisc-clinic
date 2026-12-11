import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, LogOut, UserCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export interface SidebarFooterProps {
  userName: string;
  roleLabelAr: string;
  roleLabelEn: string;
  isExpandedSidebar: boolean;
  onSwitchRoleClick?: () => void;
  onLogout: () => void;
}

export const SidebarFooter: React.FC<SidebarFooterProps> = ({
  userName,
  roleLabelAr,
  roleLabelEn,
  isExpandedSidebar,
  onSwitchRoleClick,
  onLogout,
}) => {
  const { lang } = useLanguage();

  return (
    <div className="p-3 border-t border-[#233847] bg-[#081720] space-y-2 shrink-0">
      {isExpandedSidebar ? (
        <div className="px-2.5 py-2 rounded-[10px] bg-[#142B3A]/75 border border-[#233847] flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-[8px] bg-[#1B4965] border border-[#23465D] text-[#D4A843] inline-flex items-center justify-center shrink-0">
            <UserCheck className="w-4 h-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">{userName}</p>
            <p className="text-[11px] text-[#D4A843] font-medium truncate">
              {lang === 'ar' ? roleLabelAr : roleLabelEn}
            </p>
          </div>
        </div>
      ) : null}

      <div className={`flex items-center gap-1.5 ${isExpandedSidebar ? '' : 'flex-col'}`}>
        <Link
          to="/admin/login"
          onClick={onSwitchRoleClick}
          title={lang === 'ar' ? 'تبديل الدور' : 'Switch Role'}
          aria-label={lang === 'ar' ? 'تبديل الدور' : 'Switch Role'}
          className={`${
            isExpandedSidebar ? 'flex-1 px-2.5 py-2' : 'w-10 h-9 justify-center'
          } inline-flex items-center justify-center gap-1.5 rounded-[8px] bg-[#142B3A] border border-[#233847] text-xs font-medium text-[#B7CBD9] hover:text-white hover:bg-[#1B4965] transition-colors truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A843]`}
        >
          <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
          {isExpandedSidebar && (
            <span>{lang === 'ar' ? 'تبديل الدور' : 'Switch Role'}</span>
          )}
        </Link>

        <button
          type="button"
          onClick={onLogout}
          title={lang === 'ar' ? 'تسجيل الخروج' : 'Logout'}
          aria-label={lang === 'ar' ? 'تسجيل الخروج' : 'Logout'}
          className={`${
            isExpandedSidebar ? 'p-2' : 'w-10 h-9 justify-center'
          } inline-flex items-center justify-center rounded-[8px] bg-[#142B3A] border border-[#233847] text-rose-400 hover:bg-rose-500/20 hover:border-rose-500/40 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400`}
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
