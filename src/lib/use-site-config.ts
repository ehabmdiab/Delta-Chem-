'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { siteConfig as defaults } from '@/config/site';
import type { SiteSettings } from '@/types';

function tel(value: string): string {
  const digits = value.replace(/\D/g, '');
  return digits.startsWith('0') ? `+2${digits}` : `+${digits}`;
}

export function useSiteConfig() {
  const [config, setConfig] = useState(defaults);
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_STATIC_SITE !== 'true') return;
    let active = true;
    (async () => {
      const { data, error } = await createClient().from('site_settings').select('value').eq('key', 'main').maybeSingle();
      if (error || !active || !data?.value) return;
      const info = (data.value as SiteSettings).company_info;
      if (!info || typeof info !== 'object') return;
      const phones = typeof info.telephone === 'string' ? info.telephone.split('/').map((item) => item.trim()).filter(Boolean) : [];
      const address = typeof info.headquarters_address === 'string' && info.headquarters_address ? info.headquarters_address : defaults.contact.address;
      const website = typeof info.warehouse_website === 'string' && info.warehouse_website ? info.warehouse_website : defaults.contact.warehouseUrl;
      setConfig({ ...defaults,
        contact: { ...defaults.contact,
          address, mapsDirectUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
          phone: phones[0] || defaults.contact.phone,
          phoneClean: phones[0] ? tel(phones[0]) : defaults.contact.phoneClean,
          phoneSecondary: phones[1] || defaults.contact.phoneSecondary,
          phoneSecondaryClean: phones[1] ? tel(phones[1]) : defaults.contact.phoneSecondaryClean,
          landlines: phones.length ? phones.map((display) => ({ display, tel: tel(display) })) : defaults.contact.landlines,
          email: info.email || defaults.contact.email,
          salesEmail: info.email || defaults.contact.salesEmail,
          hours: info.working_hours || defaults.contact.hours,
          workingHours: info.working_hours || defaults.contact.workingHours,
          warehousePartner: info.warehouse_partner || defaults.contact.warehousePartner,
          warehouseUrl: website,
        },
        socials: { ...defaults.socials, linkedin: info.linkedin_url || defaults.socials.linkedin },
      });
    })();
    return () => { active = false; };
  }, []);
  return config;
}
