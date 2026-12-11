import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedSpecializations } from '../data/specializations';
import { clinicLocationsData } from '../data/locations';

interface RouteMeta {
  title: string;
  description: string;
}

function upsertMetaTag(attrName: 'name' | 'property', attrValue: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonicalLink(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export const SeoHead: React.FC = () => {
  const { pathname } = useLocation();
  const {
    lang,
    localizedConfig,
    departments,
    doctors,
    library,
    news,
    stories,
    products,
    productCategories,
    storeMainSections,
  } = useLanguage();

  useEffect(() => {
    const brandName = lang === 'ar' ? 'نوديسك كلينك — د. محمد الجرباني' : 'NODISC Clinic — Dr. Al-Jurbani';

    const resolveMeta = (): RouteMeta => {
      if (pathname === '/') {
        return {
          title:
            lang === 'ar'
              ? 'نوديسك كلينك — د. محمد عبدالله الجرباني | جراحة المخ والأعصاب والعمود الفقري'
              : 'NODISC Clinic — Dr. Mohammed Al-Jurbani | Neurosurgery & Spine Center',
          description:
            lang === 'ar'
              ? 'مركز نوديسك كلينك التخصصي بصنعاء بإشراف د. محمد عبدالله الجرباني — جراحة المخ والأعصاب والعمود الفقري، علاج الألم وفق معايير Mayo Clinic، والتأهيل الحركي والصيدلية.'
              : 'Specialized neurosurgery, spine care, interventional pain management, physiotherapy rehabilitation, and clinical pharmacy in Sana’a, led by Dr. Mohammed Abdullah Al-Jurbani.',
        };
      }

      if (pathname.startsWith('/about')) {
        return {
          title: lang === 'ar' ? `عن المركز والدكتور الجرباني | ${brandName}` : `About Clinic & Dr. Al-Jurbani | ${brandName}`,
          description: localizedConfig.brand.shortAbout,
        };
      }

      if (pathname === '/patient-journey' || pathname === '/visit-guide') {
        return {
          title:
            lang === 'ar'
              ? `رحلة المريض ودليل التحضير للزيارة | ${brandName}`
              : `Patient Journey & Visit Guide | ${brandName}`,
          description:
            lang === 'ar'
              ? 'دليل المريض من طلب الموعد وإحضار أشعة الرنين المغناطيسي حتى العلاج التحفظي أو التدخل الدقيق والمتابعة.'
              : 'Complete 8-step patient guide covering pre-visit MRI preparation, conservative evaluation, pain management, and follow-up.',
        };
      }

      if (pathname === '/departments') {
        return {
          title: lang === 'ar' ? `الأقسام الطبية الأربعة | ${brandName}` : `Medical Departments | ${brandName}`,
          description:
            lang === 'ar'
              ? 'تعرّف على الأقسام الطبية المتكاملة في نوديسك كلينك: جراحة المخ والأعصاب والعمود الفقري، علاج الألم، التأهيل الحركي، والصيدلية السريرية.'
              : 'Explore the 4 integrated departments at NODISC Clinic: Neurosurgery & Spine, Pain Management, Rehabilitation, and Clinical Pharmacy.',
        };
      }

      if (pathname.startsWith('/departments/')) {
        const slug = pathname.replace('/departments/', '');
        const dept = departments.find((d) => d.slug === slug || d.id === slug);
        if (dept) {
          return {
            title: `${lang === 'ar' ? dept.nameAr : dept.nameEn} | ${brandName}`,
            description: dept.shortDesc,
          };
        }
      }

      if (pathname.startsWith('/specializations/')) {
        const slug = pathname.replace('/specializations/', '');
        const spec = getLocalizedSpecializations(lang).find((sp) => sp.slug === slug || sp.id === slug);
        if (spec) {
          return {
            title: `${spec.title} | ${brandName}`,
            description: spec.shortDescription.slice(0, 155),
          };
        }
      }

      if (pathname.startsWith('/specializations')) {
        return {
          title: lang === 'ar' ? `التخصصات الدقيقة (13 تخصصًا) | ${brandName}` : `13 Clinical Subspecialties | ${brandName}`,
          description:
            lang === 'ar'
              ? 'دليل التخصصات الـ 13 لجراحة المخ والأعصاب والعمود الفقري وعلاج الألم والتأهيل في مركز نوديسك كلينك بصنعاء.'
              : 'Directory of 13 specialized neurological, spinal, pain management, and pediatric neurosurgical conditions treated at NODISC Clinic.',
        };
      }

      if (pathname === '/doctors') {
        return {
          title: lang === 'ar' ? `الأطباء والاستشاريون | ${brandName}` : `Specialists & Medical Team | ${brandName}`,
          description:
            lang === 'ar'
              ? 'د. محمد عبدالله الجرباني — استشاري جراحة المخ والأعصاب والعمود الفقري والفريق الطبي في علاج الألم والتأهيل بصنعاء.'
              : 'Meet Dr. Mohammed Abdullah Al-Jurbani and NODISC Clinic’s interdisciplinary neurosurgical, pain, and rehabilitation specialists.',
        };
      }

      if (pathname.startsWith('/doctors/')) {
        const slug = pathname.replace('/doctors/', '');
        const doc = doctors.find((d) => d.slug === slug || d.id === slug);
        if (doc) {
          return {
            title: `${lang === 'ar' ? doc.nameAr : doc.nameEn} | ${brandName}`,
            description: doc.bio.slice(0, 155),
          };
        }
      }

      if (pathname === '/library') {
        return {
          title: lang === 'ar' ? `المكتبة الطبية التوعوية | ${brandName}` : `Medical Education Library | ${brandName}`,
          description:
            lang === 'ar'
              ? 'مقالات علمية وحالات مرضية وفيديوهات توعوية حول الانزلاق الغضروفي، عرق النسا، علاج الألم، والعلاج الطبيعي.'
              : 'Evidence-aligned educational guides, videos, and FAQs covering lumbar disc herniation, sciatica, pain relief, and spine recovery.',
        };
      }

      if (pathname.startsWith('/library/')) {
        const slug = pathname.replace('/library/', '');
        const item = library.find((l) => l.slug === slug || l.id === slug);
        if (item) {
          return {
            title: `${item.title} | ${brandName}`,
            description: item.summary.slice(0, 155),
          };
        }
      }

      if (pathname.startsWith('/media-center')) {
        return {
          title: lang === 'ar' ? `المركز الإعلامي وقصص التعافي | ${brandName}` : `Media Center & Patient Stories | ${brandName}`,
          description:
            lang === 'ar'
              ? 'منصة المركز الإعلامي لمركز نوديسك: قصص التعافي السريرية، أخبار التجهيزات، الفيديوهات التوعوية، وآراء المرضى.'
              : 'Explore clinical recovery journeys, clinic updates, medical educational videos, and moderated patient feedback.',
        };
      }

      if (pathname.startsWith('/news/')) {
        const slug = pathname.replace('/news/', '');
        const item = news.find((n) => n.slug === slug || n.id === slug);
        if (item) {
          return { title: `${item.title} | ${brandName}`, description: item.summary.slice(0, 155) };
        }
      }

      if (pathname.startsWith('/stories/')) {
        const slug = pathname.replace('/stories/', '');
        const item = stories.find((s) => s.slug === slug || s.id === slug);
        if (item) {
          return { title: `${item.title} | ${brandName}`, description: item.summary.slice(0, 155) };
        }
      }

      if (pathname.startsWith('/locations/')) {
        const slug = pathname.replace('/locations/', '');
        const branch = clinicLocationsData.find((b) => b.slug === slug || b.id === slug);
        if (branch) {
          return {
            title: `${lang === 'ar' ? branch.nameAr : branch.nameEn} | ${brandName}`,
            description: lang === 'ar' ? branch.addressAr : branch.addressEn,
          };
        }
      }

      if (pathname.startsWith('/locations')) {
        return {
          title: lang === 'ar' ? `الفروع والمواقع والخرائط | ${brandName}` : `Clinic Locations & Map | ${brandName}`,
          description:
            lang === 'ar'
              ? 'مواقع عيادات نوديسك كلينك ود. محمد الجرباني في صنعاء (شارع تعز — مركز ابن سيناء وشارع الزبيري) وزيارات الحديدة الدورية.'
              : 'Find NODISC Clinic primary center in Sana’a (Taiz Street, Ibn Sina Center), Al-Zubairi branch, and periodic Al-Hudaydah clinic schedule.',
        };
      }

      if (pathname.startsWith('/contact')) {
        return {
          title: lang === 'ar' ? `تواصل معنا وحجز الاستشارات | ${brandName}` : `Contact Us | ${brandName}`,
          description: localizedConfig.contact.directionsNote,
        };
      }

      if (pathname === '/store') {
        return {
          title:
            lang === 'ar'
              ? 'صيدلية ومتجر نوديسك كلينك | أدوية ومكملات ومستلزمات طبية في صنعاء'
              : 'NODISC Clinic Pharmacy & Store | Supplements, Braces & Spine Care',
          description:
            lang === 'ar'
              ? 'المتجر الطبي المعتمد لصيدلية نوديسك كلينك بصنعاء: مكملات الأعصاب والفيتامينات، دعامات العمود الفقري، والأجهزة التأهيلية مع توصيل سريع واستشارة صيدلانية.'
              : 'Verified clinical pharmacy & medical supply store by NODISC Clinic Sana’a: nerve supplements, orthopedic supports, rehabilitation aids, and pharmacist guidance.',
        };
      }

      if (pathname === '/store/offers') {
        return {
          title:
            lang === 'ar'
              ? 'عروض وخصومات صيدلية نوديسك كلينك | المتجر الطبي'
              : 'Pharmacy Offers & Deals | NODISC Store',
          description:
            lang === 'ar'
              ? 'تصفح العروض الأسبوعية والشهرية وكوبونات الخصم المعتمدة على المكملات والمستلزمات الطبية في متجر صيدلية نوديسك.'
              : 'Explore active pharmacy discounts, seasonal packages, and promo coupons at NODISC Clinic Store.',
        };
      }

      if (pathname.startsWith('/store/category/')) {
        const slug = decodeURIComponent(pathname.replace('/store/category/', ''));
        const cat = productCategories.find((c) => c.slug === slug || c.id === slug);
        const sec = !cat ? storeMainSections.find((s) => s.slug === slug || s.id === slug) : undefined;
        const catLabel = cat
          ? lang === 'ar'
            ? cat.nameAr
            : cat.nameEn
          : sec
          ? lang === 'ar'
            ? sec.nameAr
            : sec.nameEn
          : lang === 'ar'
          ? 'جميع منتجات الصيدلية'
          : 'All Pharmacy Products';
        return {
          title:
            lang === 'ar'
              ? `${catLabel} | صيدلية ومتجر نوديسك`
              : `${catLabel} | NODISC Pharmacy Store`,
          description:
            sec?.description ||
            (lang === 'ar'
              ? `تصفح منتجات قسم ${catLabel} المعتمدة في متجر صيدلية نوديسك كلينك بصنعاء.`
              : `Browse verified ${catLabel} products at NODISC Clinic Pharmacy Store in Sana’a.`),
        };
      }

      if (pathname.startsWith('/store/product/')) {
        const slug = decodeURIComponent(pathname.replace('/store/product/', ''));
        const prod = products.find((p) => p.slug === slug || p.id === slug);
        if (prod) {
          return {
            title:
              lang === 'ar'
                ? `${prod.name} | صيدلية نوديسك كلينك`
                : `${prod.name} | NODISC Pharmacy Store`,
            description: (prod.shortDesc || prod.fullDesc || prod.unit).slice(0, 155),
          };
        }
      }

      if (pathname === '/store/prescription') {
        return {
          title:
            lang === 'ar'
              ? 'إرسال وصفة طبية للصرف | صيدلية نوديسك كلينك'
              : 'Upload Prescription | NODISC Pharmacy Store',
          description:
            lang === 'ar'
              ? 'ارفع صورتك للوصفة الطبية للمراجعة المباشرة من صيدلي نوديسك كلينك وتجهيز الدواء.'
              : 'Submit your prescription directly to NODISC Clinic pharmacists for review and preparation.',
        };
      }

      if (pathname === '/store/cart') {
        return {
          title: lang === 'ar' ? 'سلة التسوق | متجر نوديسك كلينك' : 'Shopping Cart | NODISC Store',
          description:
            lang === 'ar'
              ? 'مراجعة سلة مشترياتك وتطبيق كوبونات الخصم ونقاط الولاء قبل إتمام الطلب.'
              : 'Review items in your pharmacy cart, apply promo codes, and redeem loyalty points.',
        };
      }

      if (pathname === '/store/checkout') {
        return {
          title: lang === 'ar' ? 'إتمام الطلب والدفع | متجر نوديسك كلينك' : 'Checkout | NODISC Store',
          description:
            lang === 'ar'
              ? 'إتمام طلب صيدلية نوديسك بخطوات مرنة والدفع عند الاستلام أو عبر المحافظ الإلكترونية المحلية.'
              : 'Complete your NODISC Pharmacy order with flexible delivery and local payment methods.',
        };
      }

      if (pathname === '/store/order-result') {
        return {
          title: lang === 'ar' ? 'تأكيد الطلب | متجر نوديسك كلينك' : 'Order Receipt | NODISC Store',
          description:
            lang === 'ar'
              ? 'تفاصيل وإيصال طلبك من صيدلية نوديسك كلينك.'
              : 'Confirmation summary and receipt for your NODISC Pharmacy order.',
        };
      }

      if (pathname === '/store/wishlist') {
        return {
          title: lang === 'ar' ? 'المفضلة | متجر نوديسك كلينك' : 'Wishlist | NODISC Store',
          description:
            lang === 'ar'
              ? 'المنتجات الطبية والمكملات المحفوظة في قائمة المفضلة الخاصة بك.'
              : 'Saved supplements and medical supplies in your NODISC Store wishlist.',
        };
      }

      if (pathname === '/store/account') {
        return {
          title:
            lang === 'ar'
              ? 'حسابي وتتبع الطلبات | صيدلية نوديسك الذكية'
              : 'My Account & Order Tracking | NODISC Store',
          description:
            lang === 'ar'
              ? 'تتبع حالة طلباتك، إدارة منبه الأدوية، ورصيد المحفظة ونقاط الولاء في صيدلية نوديسك.'
              : 'Track pharmacy orders, manage medication dose reminders, wallet balance, and loyalty points.',
        };
      }

      if (pathname.startsWith('/store/policies')) {
        return {
          title:
            lang === 'ar'
              ? 'سياسات المتجر والشحن والاسترجاع | صيدلية نوديسك'
              : 'Store Policies, Shipping & Returns | NODISC Store',
          description:
            lang === 'ar'
              ? 'سياسات الشحن والتوصيل، الاستبدال والاسترجاع، الخصوصية، والشروط والأحكام لمتجر نوديسك كلينك.'
              : 'Shipping, return/exchange, privacy, and terms of service for NODISC Clinic Pharmacy Store.',
        };
      }

      return {
        title: brandName,
        description: localizedConfig.brand.tagline,
      };
    };

    const { title, description } = resolveMeta();
    const canonicalUrl = `${window.location.origin}${pathname}`;

    document.title = title;
    upsertMetaTag('name', 'description', description);
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:locale', lang === 'ar' ? 'ar_YE' : 'en_US');
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertCanonicalLink(canonicalUrl);

    const origin = window.location.origin;
    const clinicEntity = {
      '@type': 'MedicalClinic',
      '@id': `${origin}/#clinic`,
      name: lang === 'ar' ? 'نوديسك كلينك — د. محمد عبدالله الجرباني' : 'NODISC Clinic',
      url: origin,
      telephone: '+967784545908',
      email: localizedConfig.contact.email,
      medicalSpecialty: ['Neurological', 'PainManagement', 'PhysicalTherapy'],
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Taiz Street, Roundabout 45, Ibn Sina Medical Diagnostic Center',
        addressLocality: "Sana'a",
        addressCountry: 'YE',
      },
      sameAs: [
        localizedConfig.contact.socialLinks?.facebook,
        localizedConfig.contact.socialLinks?.instagram,
        localizedConfig.contact.socialLinks?.youtube,
      ].filter(Boolean),
    };

    const graphNodes: Record<string, unknown>[] = [clinicEntity];
    const isStoreRoute = pathname.startsWith('/store');

    if (isStoreRoute) {
      graphNodes.push({
        '@type': 'Pharmacy',
        '@id': `${origin}/store#pharmacy`,
        name: lang === 'ar' ? 'صيدلية ومتجر نوديسك كلينك' : 'NODISC Clinic Pharmacy & Store',
        url: `${origin}/store`,
        telephone: '+967784545908',
        parentOrganization: { '@id': `${origin}/#clinic` },
        address: clinicEntity.address,
      });

      if (pathname.startsWith('/store/product/')) {
        const slug = decodeURIComponent(pathname.replace('/store/product/', ''));
        const matchedProduct = products.find((p) => p.slug === slug || p.id === slug);
        if (matchedProduct) {
          graphNodes.push({
            '@type': 'Product',
            name: matchedProduct.name,
            description: matchedProduct.shortDesc || matchedProduct.fullDesc || matchedProduct.unit,
            sku: matchedProduct.barcode || matchedProduct.id,
            image: matchedProduct.image,
            brand: matchedProduct.supplier
              ? { '@type': 'Brand', name: matchedProduct.supplier }
              : undefined,
            offers: {
              '@type': 'Offer',
              priceCurrency: 'YER',
              price: matchedProduct.priceYER,
              availability: matchedProduct.inStock
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
              url: canonicalUrl,
              seller: { '@id': `${origin}/store#pharmacy` },
            },
          });
        }
      }
    } else if (pathname.startsWith('/doctors')) {
      graphNodes.push({
        '@type': 'Physician',
        name: lang === 'ar' ? 'د. محمد عبدالله الجرباني' : 'Dr. Mohammed Abdullah Al-Jurbani',
        medicalSpecialty: 'Neurosurgery',
        url: canonicalUrl,
        telephone: '+967784545908',
        worksFor: { '@id': `${origin}/#clinic` },
      });
    } else {
      graphNodes.push({
        '@type': 'MedicalWebPage',
        name: title,
        description,
        url: canonicalUrl,
        inLanguage: lang,
        about: { '@id': `${origin}/#clinic` },
      });
    }

    const faqItems = library.filter((l) => l.type === 'faq' && l.faqAnswer);
    if ((pathname === '/' || pathname.startsWith('/library')) && faqItems.length > 0) {
      graphNodes.push({
        '@type': 'FAQPage',
        mainEntity: faqItems.slice(0, 8).map((f) => ({
          '@type': 'Question',
          name: f.title,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.faqAnswer,
          },
        })),
      });
    }

    const segments = pathname.split('/').filter(Boolean);
    graphNodes.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: lang === 'ar' ? 'الرئيسية' : 'Home',
          item: `${origin}/`,
        },
        ...segments.map((seg, idx) => ({
          '@type': 'ListItem',
          position: idx + 2,
          name: decodeURIComponent(seg),
          item: `${origin}/${segments.slice(0, idx + 1).join('/')}`,
        })),
      ],
    });

    const schemaPayload = {
      '@context': 'https://schema.org',
      '@graph': graphNodes,
    };

    let ldScript = document.getElementById('nodisc-jsonld') as HTMLScriptElement | null;
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'nodisc-jsonld';
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify(schemaPayload);
  }, [
    pathname,
    lang,
    localizedConfig,
    departments,
    doctors,
    library,
    news,
    stories,
    products,
    productCategories,
    storeMainSections,
  ]);

  return null;
};
