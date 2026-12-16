export const siteConfig = {
  name: 'DELTACHEM',
  fullName: 'DELTACHEM Company for Pharmaceutical & Life Science Ingredients',
  tagline: 'Pharmaceutical, Veterinary, Cosmetic & Nutraceutical Raw Materials',
  description:
    'Importer and distributor of certified human pharmaceutical, veterinary, cosmetic, and nutraceutical raw materials in Egypt and the MENA region.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://deltachem.com.eg',
  contact: {
    address: '64 Abdel Aziz Hegazy Street, El Togarieen, Gesr El-Suez, Cairo, Egypt',
    address_ar: '٦٤ شارع عبد العزيز حجازي، التجاريين، جسر السويس، القاهرة، مصر',
    mapsQuery: '64 Abdel Aziz Hegazy Street, El Togarieen, Gesr El-Suez, Cairo, Egypt',
    mapsEmbedUrl:
      'https://maps.google.com/maps?q=64+Abdel+Aziz+Hegazy+Street,+El+Togarieen,+Gesr+El-Suez,+Cairo,+Egypt&t=&z=16&ie=UTF8&iwloc=&output=embed',
    mapsDirectUrl:
      'https://www.google.com/maps/search/?api=1&query=64+Abdel+Aziz+Hegazy+Street,+El+Togarieen,+Gesr+El-Suez,+Cairo,+Egypt',
    phone: '0226988187',
    phoneClean: '+20226988187',
    phoneSecondary: '0226988217',
    phoneSecondaryClean: '+20226988217',
    landlines: [
      { display: '0226988187', tel: '+20226988187' },
      { display: '0226988217', tel: '+20226988217' },
    ],
    mobiles: [
      { display: '01003875503', tel: '+201003875503' },
      { display: '01210110609', tel: '+201210110609' },
    ],
    whatsapp: {
      display: '010 02998498',
      tel: '+201002998498',
      url: 'https://wa.me/201002998498',
    },
    email: 'sales@deltachem.com.eg',
    salesEmail: 'sales@deltachem.com.eg',
    procurementEmails: [
      'purchase@deltachem.com.eg',
      'hamid@deltachem.com.eg',
      'info@harvestpharma-eg.com',
    ] as const,
    hrEmail: 'Hr@deltachem.com.eg',
    departments: {
      sales: {
        label: 'Local Distribution & Sales',
        label_ar: 'المبيعات والتوزيع المحلي',
        emails: ['sales@deltachem.com.eg'],
      },
      procurement: {
        label: 'International Suppliers & Procurement',
        label_ar: 'الموردون الدوليون والمشتريات',
        emails: [
          'purchase@deltachem.com.eg',
          'hamid@deltachem.com.eg',
          'info@harvestpharma-eg.com',
        ],
      },
      hr: {
        label: 'Human Resources & Careers',
        label_ar: 'الموارد البشرية والتوظيف',
        emails: ['Hr@deltachem.com.eg'],
      },
    },
    hours: 'Sunday - Thursday: 9:00 AM - 5:00 PM (Cairo Time)',
    hours_ar: 'الأحد - الخميس: ٩:٠٠ ص - ٥:٠٠ م (توقيت القاهرة)',
    workingHours: 'Sunday - Thursday: 9:00 AM - 5:00 PM (Cairo Time)',
    workingHours_ar: 'الأحد - الخميس: ٩:٠٠ ص - ٥:٠٠ م (توقيت القاهرة)',
    warehousePartner: 'Harvest Pharma Logistics (Cairo)',
    warehousePartner_ar: 'لوجستيات هارفست فارما (القاهرة)',
    warehouseUrl: 'https://www.harvestpharma-eg.com',
    headquartersWarehouse: {
      address:
        'Block 3L06, Al Tajamouat Industrial Park (Cairo Ismailia Desert Road), 10th of Ramadan City, Egypt',
      address_ar:
        'قطعة 3L06، مجمع التجمعات الصناعية (طريق القاهرة الإسماعيلية الصحراوي)، مدينة العاشر من رمضان، مصر',
      mapsQuery:
        'Block 3L06, Al Tajamouat Industrial Park, Cairo Ismailia Desert Road, 10th of Ramadan City, Egypt',
      mapsEmbedUrl:
        'https://maps.google.com/maps?q=Block+3L06,+Al+Tajamouat+Industrial+Park,+Cairo+Ismailia+Desert+Road,+10th+of+Ramadan+City,+Egypt&t=&z=15&ie=UTF8&iwloc=&output=embed',
      mapsDirectUrl:
        'https://www.google.com/maps/search/?api=1&query=Block+3L06,+Al+Tajamouat+Industrial+Park,+Cairo+Ismailia+Desert+Road,+10th+of+Ramadan+City,+Egypt',
      landlines: [
        { display: '055 4334141', tel: '+20554334141' },
        { display: '055 4334142', tel: '+20554334142' },
      ],
    },
    locations: [
      {
        id: 'cairo-head-office',
        badge: 'Cairo Head Office',
        badge_ar: 'مكتب القاهرة',
        title: 'Cairo Head Office',
        title_ar: 'مكتب القاهرة — جسر السويس',
        address: '64 Abdel Aziz Hegazy Street, El Togarieen, Gesr El-Suez, Cairo, Egypt',
        address_ar: '٦٤ شارع عبد العزيز حجازي، التجاريين، جسر السويس، القاهرة، مصر',
        landlines: [
          { display: '0226988187', tel: '+20226988187' },
          { display: '0226988217', tel: '+20226988217' },
        ],
        mapsEmbedUrl:
          'https://maps.google.com/maps?q=64+Abdel+Aziz+Hegazy+Street,+El+Togarieen,+Gesr+El-Suez,+Cairo,+Egypt&t=&z=16&ie=UTF8&iwloc=&output=embed',
        mapsDirectUrl:
          'https://www.google.com/maps/search/?api=1&query=64+Abdel+Aziz+Hegazy+Street,+El+Togarieen,+Gesr+El-Suez,+Cairo,+Egypt',
      },
      {
        id: 'headquarters-warehouse',
        badge: 'Headquarters & Warehouse',
        badge_ar: 'المقر الرئيسي والمخازن',
        title: 'Headquarters & Warehouse — 10th of Ramadan City',
        title_ar: 'المقر الرئيسي والمخازن — العاشر من رمضان',
        address:
          'Block 3L06, Al Tajamouat Industrial Park (Cairo Ismailia Desert Road), 10th of Ramadan City, Egypt',
        address_ar:
          'قطعة 3L06، مجمع التجمعات الصناعية (طريق القاهرة الإسماعيلية الصحراوي)، مدينة العاشر من رمضان، مصر',
        landlines: [
          { display: '055 4334141', tel: '+20554334141' },
          { display: '055 4334142', tel: '+20554334142' },
        ],
        mapsEmbedUrl:
          'https://maps.google.com/maps?q=Block+3L06,+Al+Tajamouat+Industrial+Park,+Cairo+Ismailia+Desert+Road,+10th+of+Ramadan+City,+Egypt&t=&z=15&ie=UTF8&iwloc=&output=embed',
        mapsDirectUrl:
          'https://www.google.com/maps/search/?api=1&query=Block+3L06,+Al+Tajamouat+Industrial+Park,+Cairo+Ismailia+Desert+Road,+10th+of+Ramadan+City,+Egypt',
      },
    ],
  },
  socials: {
    linkedin: 'https://www.linkedin.com/company/delta-for-pharmaceutical-chemicals-deltachem/',
    facebook: 'https://www.facebook.com/people/Deltachem/61592757665093/',
    harvestLinkedin: 'https://www.linkedin.com/company/harvest-pharma/',
    harvestFacebook: 'https://www.facebook.com/people/Harvest-pharma/61592903998227/',
    whatsappPrimary: 'https://wa.me/201002998498',
    whatsappSecondary: 'https://wa.me/201002998498',
  },
  nav: [
    {
      title: 'Products',
      title_ar: 'المنتجات',
      href: '/products',
      children: [
        {
          title: 'Human Pharmaceutical Raw Materials',
          title_ar: 'الخامات البشرية',
          href: '/divisions/human-raw-materials',
          desc: 'Human antibiotics, analgesics, anthelmintics, and pharma excipients',
        },
        {
          title: 'Veterinary Raw Materials',
          title_ar: 'الخامات البيطرية',
          href: '/divisions/veterinary-raw-materials',
          desc: 'Veterinary antibiotics, antiparasitics, and feed-grade vitamins',
        },
        {
          title: 'Cosmetics Raw Materials',
          title_ar: 'خامات مستحضرات التجميل',
          href: '/divisions/cosmetics-raw-materials',
          desc: 'Carbomers, UV filters, emollients, surfactants, and preservatives',
        },
        {
          title: 'Nutraceutical Raw Materials',
          title_ar: 'خامات المكملات الغذائية',
          href: '/divisions/nutraceutical-raw-materials',
          desc: 'Vitamins, gluconates, minerals, and food-grade sweeteners',
        },
      ],
    },
    {
      title: 'About Us',
      title_ar: 'عن دلتا كيم',
      href: '/about',
    },
    {
      title: 'Services',
      title_ar: 'الخدمات',
      href: '/services',
    },
    {
      title: 'Quality & Regulatory',
      title_ar: 'الجودة والشؤون التنظيمية',
      href: '/quality-regulatory',
    },
    {
      title: 'Supply Chain',
      title_ar: 'سلاسل الإمداد والتخزين',
      href: '/supply-chain',
    },
    {
      title: 'Industries',
      title_ar: 'القطاعات الصناعية',
      href: '/industries',
    },
    {
      title: 'Global Partners',
      title_ar: 'شركاؤنا العالميون',
      href: '/partners',
    },
    {
      title: 'Insights',
      title_ar: 'الأخبار والمقالات',
      href: '/insights',
    },
    {
      title: 'Contact',
      title_ar: 'اتصل بنا',
      href: '/contact',
    },
  ],
};

export const SITE_CONFIG = siteConfig;
