import { YemenCity } from '../types/location.types';
import { YEMEN_GOVERNORATES } from './yemen-governorates';

export const YEMEN_CITIES: YemenCity[] = [
  { id: 'sanaa', governorateId: 'GOV-SA-CAP', nameAr: 'صنعاء', nameEn: "Sana'a", keywords: ['صنعاء', 'sanaa', 'امانة العاصمة'] },
  { id: 'aden', governorateId: 'GOV-ADE', nameAr: 'عدن', nameEn: 'Aden', keywords: ['عدن', 'aden', 'كريتر', 'المنصورة'] },
  { id: 'taiz', governorateId: 'GOV-TAI', nameAr: 'تعز', nameEn: 'Taiz', keywords: ['تعز', 'taiz', 'taizz', 'الحوبان'] },
  { id: 'ibb', governorateId: 'GOV-IBB', nameAr: 'إب', nameEn: 'Ibb', keywords: ['اب', 'إب', 'ibb'] },
  { id: 'hudaydah', governorateId: 'GOV-HUD', nameAr: 'الحديدة', nameEn: 'Al Hudaydah', keywords: ['الحديدة', 'hudaydah', 'hodeidah'] },
  { id: 'mukalla', governorateId: 'GOV-HAD', nameAr: 'المكلا', nameEn: 'Al Mukalla', keywords: ['المكلا', 'حضرموت', 'mukalla'] },
  { id: 'seiyun', governorateId: 'GOV-HAD', nameAr: 'سيئون', nameEn: 'Seiyun', keywords: ['سيئون', 'حضرموت', 'seiyun'] },
  { id: 'tarim', governorateId: 'GOV-HAD', nameAr: 'تريم', nameEn: 'Tarim', keywords: ['تريم', 'حضرموت', 'tarim'] },
  { id: 'shihr', governorateId: 'GOV-HAD', nameAr: 'الشحر', nameEn: 'Ash Shihr', keywords: ['الشحر', 'حضرموت', 'shihr'] },
  { id: 'dhamar', governorateId: 'GOV-DHA', nameAr: 'ذمار', nameEn: 'Dhamar', keywords: ['ذمار', 'dhamar'] },
  { id: 'amran', governorateId: 'GOV-AMR', nameAr: 'عمران', nameEn: 'Amran', keywords: ['عمران', 'amran'] },
  { id: 'khamir', governorateId: 'GOV-AMR', nameAr: 'خمر', nameEn: 'Khamir', keywords: ['خمر', 'عمران', 'khamir'] },
  { id: 'saadah', governorateId: 'GOV-SAD', nameAr: 'صعدة', nameEn: "Sa'dah", keywords: ['صعدة', 'saadah', 'sadah'] },
  { id: 'marib', governorateId: 'GOV-MAR', nameAr: 'مأرب', nameEn: 'Marib', keywords: ['مأرب', 'مارب', 'marib'] },
  { id: 'al-bayda', governorateId: 'GOV-BAY', nameAr: 'البيضاء', nameEn: 'Al Bayda', keywords: ['البيضاء', 'bayda'] },
  { id: 'radaa', governorateId: 'GOV-BAY', nameAr: 'رداع', nameEn: "Rada'a", keywords: ['رداع', 'البيضاء', 'radaa'] },
  { id: 'hajjah', governorateId: 'GOV-HAJ', nameAr: 'حجة', nameEn: 'Hajjah', keywords: ['حجة', 'hajjah'] },
  { id: 'abs', governorateId: 'GOV-HAJ', nameAr: 'عبس', nameEn: 'Abs', keywords: ['عبس', 'حجة', 'abs'] },
  { id: 'mahwit', governorateId: 'GOV-MAH', nameAr: 'المحويت', nameEn: 'Al Mahwit', keywords: ['المحويت', 'mahwit'] },
  { id: 'ataq', governorateId: 'GOV-SHA', nameAr: 'عتق', nameEn: 'Ataq', keywords: ['عتق', 'شبوة', 'ataq'] },
  { id: 'zinjibar', governorateId: 'GOV-ABY', nameAr: 'زنجبار', nameEn: 'Zinjibar', keywords: ['زنجبار', 'ابين', 'zinjibar'] },
  { id: 'jaar', governorateId: 'GOV-ABY', nameAr: 'جعار', nameEn: "Ja'ar", keywords: ['جعار', 'ابين', 'jaar'] },
  { id: 'lahij', governorateId: 'GOV-LAH', nameAr: 'الحوطة (لحج)', nameEn: 'Al Hawtah (Lahij)', keywords: ['لحج', 'الحوطة', 'lahij'] },
  { id: 'ghaydah', governorateId: 'GOV-MHR', nameAr: 'الغيضة', nameEn: 'Al Ghaydah', keywords: ['الغيضة', 'المهرة', 'ghaydah'] },
  { id: 'hadibo', governorateId: 'GOV-SOC', nameAr: 'حديبو (سقطرى)', nameEn: 'Hadibo (Socotra)', keywords: ['حديبو', 'سقطرى', 'hadibo', 'socotra'] },
  { id: 'hazm', governorateId: 'GOV-JAW', nameAr: 'الحزم (الجوف)', nameEn: 'Al Hazm (Al Jawf)', keywords: ['الحزم', 'الجوف', 'hazm'] },
  { id: 'dhale', governorateId: 'GOV-DAL', nameAr: 'الضالع', nameEn: "Ad Dali'", keywords: ['الضالع', 'dhale', 'dali'] },
  { id: 'yarim', governorateId: 'GOV-IBB', nameAr: 'يريم', nameEn: 'Yarim', keywords: ['يريم', 'اب', 'yarim'] },
  { id: 'jiblah', governorateId: 'GOV-IBB', nameAr: 'جبلة', nameEn: 'Jiblah', keywords: ['جبلة', 'اب', 'jiblah'] },
  { id: 'bajil', governorateId: 'GOV-HUD', nameAr: 'باجل', nameEn: 'Bajil', keywords: ['باجل', 'الحديدة', 'bajil'] },
  { id: 'zabid', governorateId: 'GOV-HUD', nameAr: 'زبيد', nameEn: 'Zabid', keywords: ['زبيد', 'الحديدة', 'zabid'] },
  { id: 'bayt-alfaqih', governorateId: 'GOV-HUD', nameAr: 'بيت الفقيه', nameEn: 'Bayt al-Faqih', keywords: ['بيت الفقيه', 'الحديدة', 'faqih'] },
  { id: 'mokha', governorateId: 'GOV-TAI', nameAr: 'المخا', nameEn: 'Al Mukha', keywords: ['المخا', 'تعز', 'mokha', 'mocha'] },
  { id: 'turbah', governorateId: 'GOV-TAI', nameAr: 'التربة', nameEn: 'At Turbah', keywords: ['التربة', 'تعز', 'turbah'] },
  { id: 'jabin', governorateId: 'GOV-RAY', nameAr: 'الجبين (ريمة)', nameEn: 'Al Jabin (Raymah)', keywords: ['الجبين', 'ريمة', 'jabin', 'raymah'] },
  { id: 'maabar', governorateId: 'GOV-DHA', nameAr: 'معبر', nameEn: "Ma'bar", keywords: ['معبر', 'ذمار', 'mabar'] },
];

export function findYemenCity(value?: string): YemenCity | undefined {
  if (!value) return undefined;
  const q = value.trim().toLowerCase();
  return YEMEN_CITIES.find(
    (c) =>
      c.id.toLowerCase() === q ||
      c.nameAr.toLowerCase() === q ||
      c.nameEn.toLowerCase() === q ||
      c.keywords.some((k) => k.toLowerCase() === q)
  );
}

export function getGovernorateForCity(cityValue?: string) {
  const city = findYemenCity(cityValue);
  if (!city) return undefined;
  return YEMEN_GOVERNORATES.find((g) => g.id === city.governorateId);
}
