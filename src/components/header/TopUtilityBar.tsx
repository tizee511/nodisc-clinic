import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Phone } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const TopUtilityBar: React.FC = () => {
  const { lang, localizedConfig } = useLanguage();

  return (
    <div className="hidden lg:block bg-[#0B1F2B] text-[#CBD5E1] border-b border-[#5FA8D3]/15 text-xs">
      <div className="max-w-7xl mx-auto px-6 h-9 flex items-center justify-between gap-4">
        <div className="flex items-center gap-5 min-w-0">
          <Link
            to="/locations"
            className="inline-flex items-center gap-1.5 hover:text-[#97CDE9] transition-colors truncate"
          >
            <MapPin className="w-3.5 h-3.5 text-[#D4A843] shrink-0" />
            <span className="truncate">{localizedConfig.contact.address}</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[#97CDE9]/90 shrink-0">
            <Clock className="w-3.5 h-3.5 text-[#5FA8D3] shrink-0" />
            <span>
              {localizedConfig.contact.workingPeriods[0]?.time} ·{' '}
              {localizedConfig.contact.workingPeriods[1]?.time}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          {localizedConfig.contact.phones[0] && (
            <a
              href={`tel:${localizedConfig.contact.phones[0].value.replace(/\s+/g, '')}`}
              dir="ltr"
              className="inline-flex items-center gap-1.5 font-mono font-semibold text-white hover:text-[#E0C279] transition-colors tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-[#D4A843]" />
              <span>{localizedConfig.contact.phones[0].value}</span>
            </a>
          )}
          {localizedConfig.contact.whatsappUrl && (
            <a
              href={localizedConfig.contact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-300 hover:text-emerald-200 font-semibold transition-colors"
            >
              {lang === 'ar' ? 'واتساب' : 'WhatsApp'}
            </a>
          )}
          <div className="flex items-center gap-2 border-s border-white/15 ps-3">
            {localizedConfig.contact.socialLinks?.facebook && (
              <a
                href={localizedConfig.contact.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                FB
              </a>
            )}
            {localizedConfig.contact.socialLinks?.instagram && (
              <a
                href={localizedConfig.contact.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                IG
              </a>
            )}
            {localizedConfig.contact.socialLinks?.youtube && (
              <a
                href={localizedConfig.contact.socialLinks.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                YT
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
