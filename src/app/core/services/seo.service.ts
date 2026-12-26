import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { AppSettingsService } from '../config/app-settings.service';
import { LocaleService } from '../i18n/locale.service';

export interface RouteSeoInput {
  url: string;
  titleKey?: string;
  descriptionKey?: string;
  homeTitle?: boolean;
  noIndex?: boolean;
}

const STRUCTURED_DATA_ID = 'temple-structured-data';

@Injectable({
  providedIn: 'root',
})
export class SeoService {
  private readonly document = inject(DOCUMENT);
  private readonly titleService = inject(Title);
  private readonly meta = inject(Meta);
  private readonly settings = inject(AppSettingsService);
  private readonly locale = inject(LocaleService);

  updateRouteSeo(input: RouteSeoInput): string {
    const temple = this.settings.temple();
    const seo = this.settings.seo();
    const siteUrl = this.normalizeSiteUrl(seo.siteUrl);
    const path = this.normalizePath(input.url);
    const canonicalUrl = `${siteUrl}${path}`;
    const imageUrl = this.toAbsoluteUrl(siteUrl, seo.defaultImagePath);

    const rawTitle = input.titleKey
      ? this.locale.instant(input.titleKey, { temple: temple.name })
      : temple.name;
    const finalTitle =
      input.homeTitle || !input.titleKey ? rawTitle : `${rawTitle} - ${temple.name}`;

    const descriptionKey = input.descriptionKey ?? 'meta.home.description';
    const description = this.locale.instant(descriptionKey, { temple: temple.name });
    const robots = input.noIndex ? 'noindex, nofollow' : 'index, follow';

    this.titleService.setTitle(finalTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'robots', content: robots });

    this.meta.updateTag({ property: 'og:title', content: finalTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ property: 'og:site_name', content: temple.name });
    this.meta.updateTag({ property: 'og:image', content: imageUrl });
    this.meta.updateTag({
      property: 'og:image:width',
      content: String(seo.defaultImageWidth),
    });
    this.meta.updateTag({
      property: 'og:image:height',
      content: String(seo.defaultImageHeight),
    });

    this.meta.updateTag({ name: 'twitter:title', content: finalTitle });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    this.meta.updateTag({ name: 'twitter:image', content: imageUrl });

    this.updateCanonicalLink(canonicalUrl);
    this.updateStructuredData({
      siteUrl,
      canonicalUrl,
      imageUrl,
      path,
      pageTitle: rawTitle,
      description,
      noIndex: input.noIndex === true,
    });

    return finalTitle;
  }

  private updateCanonicalLink(href: string): void {
    const head = this.document.head;
    if (!head) {
      return;
    }

    const existingLinks = Array.from(
      head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]')
    );
    const canonical = existingLinks[0] ?? this.document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    canonical.setAttribute('href', href);

    if (!existingLinks[0]) {
      head.appendChild(canonical);
    }

    for (let i = 1; i < existingLinks.length; i++) {
      existingLinks[i].remove();
    }
  }

  private updateStructuredData(params: {
    siteUrl: string;
    canonicalUrl: string;
    imageUrl: string;
    path: string;
    pageTitle: string;
    description: string;
    noIndex: boolean;
  }): void {
    const head = this.document.head;
    if (!head) {
      return;
    }

    const temple = this.settings.temple();
    const seo = this.settings.seo();
    const contact = this.settings.contact();
    const socialLinks = Object.values(this.settings.socialLinks()).filter(
      url => typeof url === 'string' && /^https?:\/\//i.test(url.trim())
    );
    const logoUrl = this.toAbsoluteUrl(siteUrlOrDefault(params.siteUrl), temple.logoPath);

    const placeOfWorship: Record<string, unknown> = {
      '@type': 'PlaceOfWorship',
      '@id': `${params.siteUrl}/#place-of-worship`,
      name: temple.name,
      alternateName: seo.alternateNames,
      url: `${params.siteUrl}/`,
      description: this.locale.instant('meta.home.description', { temple: temple.name }),
      email: contact.email,
      logo: logoUrl,
      image: params.imageUrl,
      address: {
        '@type': 'PostalAddress',
        streetAddress: contact.street,
        addressLocality: contact.city,
        addressRegion: contact.state,
        postalCode: contact.zip,
        addressCountry: 'US',
      },
    };

    if (contact.phone.trim()) {
      placeOfWorship['telephone'] = contact.phone.trim();
    }

    if (seo.geo) {
      placeOfWorship['geo'] = {
        '@type': 'GeoCoordinates',
        latitude: seo.geo.latitude,
        longitude: seo.geo.longitude,
      };
    }

    if (seo.openingHours && seo.openingHours.length > 0) {
      placeOfWorship['openingHoursSpecification'] = seo.openingHours.map(entry => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: entry.dayOfWeek,
        opens: entry.opens,
        closes: entry.closes,
      }));
    }

    if (socialLinks.length > 0) {
      placeOfWorship['sameAs'] = socialLinks;
    }

    const graph: Record<string, unknown>[] = [
      {
        '@type': 'WebSite',
        '@id': `${params.siteUrl}/#website`,
        url: `${params.siteUrl}/`,
        name: temple.name,
        alternateName: seo.alternateNames,
      },
      placeOfWorship,
    ];

    if (!params.noIndex && params.path !== '/') {
      const items: Record<string, unknown>[] = [
        {
          '@type': 'ListItem',
          position: 1,
          name: this.locale.instant('nav.home'),
          item: `${params.siteUrl}/`,
        },
      ];

      if (params.path.startsWith('/services/') && params.path !== '/services/religious-services') {
        items.push({
          '@type': 'ListItem',
          position: 2,
          name: this.locale.instant('nav.services'),
          item: `${params.siteUrl}/services/religious-services`,
        });
      }

      items.push({
        '@type': 'ListItem',
        position: items.length + 1,
        name: params.pageTitle,
        item: params.canonicalUrl,
      });

      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: items,
      });
    }

    const payload = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });

    let script = head.querySelector<HTMLScriptElement>(`script#${STRUCTURED_DATA_ID}`);
    if (!script) {
      script = this.document.createElement('script');
      script.id = STRUCTURED_DATA_ID;
      script.type = 'application/ld+json';
      head.appendChild(script);
    }
    script.textContent = payload;
  }

  private normalizeSiteUrl(url: string): string {
    return url.trim().replace(/\/+$/, '');
  }

  private normalizePath(url: string): string {
    const clean = (url || '/').split(/[?#]/)[0].trim();
    const withLeadingSlash = clean.startsWith('/') ? clean : `/${clean}`;
    if (withLeadingSlash === '/') {
      return '/';
    }
    return withLeadingSlash.replace(/\/+$/, '');
  }

  private toAbsoluteUrl(siteUrl: string, assetPath: string): string {
    const trimmed = assetPath.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    const cleanAsset = trimmed.replace(/^\/+/, '');
    return `${siteUrl}/${cleanAsset}`;
  }
}

function siteUrlOrDefault(siteUrl: string): string {
  return siteUrl || 'https://ricgurudwara.org';
}
