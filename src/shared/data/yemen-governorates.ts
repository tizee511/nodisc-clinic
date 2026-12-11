import { YemenGovernorate } from '../types/location.types';

export const YEMEN_GOVERNORATES: YemenGovernorate[] = [
  { id: 'GOV-SA-CAP', nameAr: 'أمانة العاصمة (صنعاء)', nameEn: "Sana'a Capital", keywords: ['صنعاء', 'امانة العاصمة', 'sanaa'] },
  { id: 'GOV-SAN', nameAr: 'محافظة صنعاء', nameEn: "Sana'a Governorate", keywords: ['صنعاء', 'همدان', 'بني مطر', 'sanaa'] },
  { id: 'GOV-ADE', nameAr: 'عدن', nameEn: 'Aden', keywords: ['عدن', 'كريتر', 'المنصورة', 'aden'] },
  { id: 'GOV-TAI', nameAr: 'تعز', nameEn: 'Taiz', keywords: ['تعز', 'الحوبان', 'المخا', 'taiz', 'taizz'] },
  { id: 'GOV-IBB', nameAr: 'إب', nameEn: 'Ibb', keywords: ['اب', 'إب', 'يريم', 'جبلة', 'ibb'] },
  { id: 'GOV-HUD', nameAr: 'الحديدة', nameEn: 'Al Hudaydah', keywords: ['الحديدة', 'باجل', 'زبيد', 'hudaydah', 'hodeidah'] },
  { id: 'GOV-HAD', nameAr: 'حضرموت', nameEn: 'Hadhramaut', keywords: ['حضرموت', 'المكلا', 'سيئون', 'تريم', 'الشحر', 'hadhramaut'] },
  { id: 'GOV-DHA', nameAr: 'ذمار', nameEn: 'Dhamar', keywords: ['ذمار', 'معبر', 'dhamar'] },
  { id: 'GOV-AMR', nameAr: 'عمران', nameEn: 'Amran', keywords: ['عمران', 'خمر', 'ريده', 'amran'] },
  { id: 'GOV-SAD', nameAr: 'صعدة', nameEn: "Sa'dah", keywords: ['صعدة', 'saada', 'sadah'] },
  { id: 'GOV-MAR', nameAr: 'مأرب', nameEn: 'Marib', keywords: ['مأرب', 'مارب', 'marib'] },
  { id: 'GOV-BAY', nameAr: 'البيضاء', nameEn: 'Al Bayda', keywords: ['البيضاء', 'رداع', 'al bayda', 'bayda'] },
  { id: 'GOV-HAJ', nameAr: 'حجة', nameEn: 'Hajjah', keywords: ['حجة', 'عبس', 'حرض', 'hajjah'] },
  { id: 'GOV-MAH', nameAr: 'المحويت', nameEn: 'Al Mahwit', keywords: ['المحويت', 'mahwit'] },
  { id: 'GOV-SHA', nameAr: 'شبوة', nameEn: 'Shabwah', keywords: ['شبوة', 'عتق', 'بيحان', 'shabwah'] },
  { id: 'GOV-ABY', nameAr: 'أبين', nameEn: 'Abyan', keywords: ['أبين', 'زنجبار', 'جعار', 'abyan'] },
  { id: 'GOV-LAH', nameAr: 'لحج', nameEn: 'Lahij', keywords: ['لحج', 'الحوطة', 'lahij', 'lahj'] },
  { id: 'GOV-MHR', nameAr: 'المهرة', nameEn: 'Al Mahrah', keywords: ['المهرة', 'الغيضة', 'قشن', 'mahrah'] },
  { id: 'GOV-SOC', nameAr: 'أرخبيل سقطرى', nameEn: 'Socotra', keywords: ['سقطرى', 'حديبو', 'socotra'] },
  { id: 'GOV-JAW', nameAr: 'الجوف', nameEn: 'Al Jawf', keywords: ['الجوف', 'الحزم', 'jawf'] },
  { id: 'GOV-DAL', nameAr: 'الضالع', nameEn: "Ad Dali'", keywords: ['الضالع', 'دمت', 'dhale', 'dali'] },
  { id: 'GOV-RAY', nameAr: 'ريمة', nameEn: 'Raymah', keywords: ['ريمة', 'الجبين', 'raymah'] },
];

export function findYemenGovernorate(query?: string): YemenGovernorate | undefined {
  if (!query) return undefined;
  const q = query.trim().toLowerCase();
  return YEMEN_GOVERNORATES.find(
    (g) =>
      g.id.toLowerCase() === q ||
      g.nameAr.toLowerCase() === q ||
      g.nameEn.toLowerCase() === q ||
      g.keywords.some((k) => k.toLowerCase() === q)
  );
}
