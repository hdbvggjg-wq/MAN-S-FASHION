import { useEffect } from 'react';
import type { Product } from '../types/store';

interface SeoHeadProps {
  products: Product[];
}

/**
 * Dynamically keeps canonical URL, og:url, and live Product ItemList JSON-LD
 * structured data synced with the deployed origin (Render / custom domain) and
 * the active Google Sheet catalog.
 */
export function SeoHead({ products }: SeoHeadProps) {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const origin = window.location.origin;
    const canonicalUrl = `${origin}${window.location.pathname}`;

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.setAttribute('content', canonicalUrl);

    const scriptId = 'mf-product-schema-ld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (products.length === 0) {
      script?.remove();
      return;
    }

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const itemList = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: "MAN'S FASHION Collection",
      itemListElement: products.slice(0, 20).map((product, idx) => {
        const absImage = product.image
          ? product.image.startsWith('http')
            ? product.image
            : `${origin}${product.image}`
          : `${origin}/assets/aistudio/IMG-20261230-WA0058_3ec68999.jpg`;

        return {
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'Product',
            name: product.name,
            description: product.description,
            category: product.categoryLabel,
            image: absImage,
            brand: {
              '@type': 'Brand',
              name: "MAN'S FASHION",
            },
            offers: {
              '@type': 'Offer',
              priceCurrency: 'BDT',
              price: String(product.price),
              availability: product.inStock
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
              url: canonicalUrl,
            },
          },
        };
      }),
    };

    script.textContent = JSON.stringify(itemList);
  }, [products]);

  return null;
}
