import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { brandConfig } from '@/config/brand.config';
import { ROUTE_SEO, SITE_ORIGIN } from '@/config/seo.config';

function upsertMeta(attrName, attrValue, content) {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function PageHead({ title, description, noIndex = false }) {
  const { pathname } = useLocation();
  const routeMeta = ROUTE_SEO[pathname] || {};

  const finalTitle =
    title ||
    routeMeta.title ||
    `${brandConfig.name} | South Indian Digital School (LKG–Class 12)`;
  const finalDescription =
    description ||
    routeMeta.description ||
    'South India’s Tamil-first digital schooling platform for LKG, UKG, and Classes 1–12 following Tamil Nadu State Board (Samacheer Kalvi).';
  const canonicalUrl = `${SITE_ORIGIN}${pathname}`;
  const robotsContent = noIndex ? 'noindex, nofollow' : 'index, follow';

  useEffect(() => {
    document.title = finalTitle;
    upsertMeta('name', 'description', finalDescription);
    upsertMeta('name', 'robots', robotsContent);
    upsertLink('canonical', canonicalUrl);

    // Open Graph metadata
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:title', finalTitle);
    upsertMeta('property', 'og:description', finalDescription);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:site_name', brandConfig.name);
    upsertMeta('property', 'og:image', `${SITE_ORIGIN}/brand-logo.png`);

    // Structured data for public pages (no false accreditation claims)
    const scriptId = 'kalvinet-jsonld';
    let scriptEl = document.getElementById(scriptId);
    if (noIndex) {
      if (scriptEl) scriptEl.remove();
    } else {
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = scriptId;
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'EducationalOrganization',
        name: brandConfig.name,
        url: SITE_ORIGIN,
        description: finalDescription,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Chennai',
          addressRegion: 'Tamil Nadu',
          postalCode: '600017',
          addressCountry: 'IN',
        },
        inLanguage: ['en', 'ta'],
      });
    }
  }, [finalTitle, finalDescription, canonicalUrl, robotsContent, noIndex]);

  return null;
}
