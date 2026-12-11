export interface YemenGovernorate {
  id: string;
  nameAr: string;
  nameEn: string;
  keywords: string[];
}

export interface YemenCity {
  id: string;
  governorateId: string;
  nameAr: string;
  nameEn: string;
  keywords: string[];
}
