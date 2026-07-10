const BASE_URL = "https://pixelforge.app";

// Organization Schema
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "PixelForge",
    url: BASE_URL,
    logo: `${BASE_URL}/logo.png`,
    description:
      "Free online image editing platform with 50+ tools for resizing, compressing, converting, and enhancing images.",
    sameAs: [
      "https://twitter.com/pixelforge",
      "https://github.com/pixelforge",
      "https://linkedin.com/company/pixelforge",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "support@pixelforge.app",
      availableLanguage: "English",
    },
  };
}

// WebSite Schema
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "PixelForge",
    url: BASE_URL,
    description:
      "Free online image editor — resize, compress, crop, convert, and enhance images directly in your browser.",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${BASE_URL}/tools?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

// WebApplication Schema (for tool pages)
export function webAppSchema(name: string, description: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    url: `${BASE_URL}${path}`,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: ["No registration required", "Works in browser", "Free to use"],
    screenshot: `${BASE_URL}/screenshots/${path.replace("/", "")}.jpg`,
  };
}

// BreadcrumbList Schema
export function breadcrumbSchema(
  items: Array<{ name: string; url: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${BASE_URL}${item.url}`,
    })),
  };
}

// FAQ Schema
export function faqSchema(
  faqs: Array<{ question: string; answer: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

// Article Schema (for blog posts)
export function articleSchema({
  title,
  description,
  author,
  datePublished,
  dateModified,
  image,
  url,
}: {
  title: string;
  description: string;
  author: string;
  datePublished: string;
  dateModified: string;
  image: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    author: { "@type": "Person", name: author },
    datePublished,
    dateModified,
    image: `${BASE_URL}${image}`,
    publisher: {
      "@type": "Organization",
      name: "PixelForge",
      logo: { "@type": "ImageObject", url: `${BASE_URL}/logo.png` },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${BASE_URL}${url}` },
  };
}

// Combined page schema for tool pages
export function toolPageSchemas(
  toolName: string,
  toolDescription: string,
  toolPath: string,
  breadcrumbs: Array<{ name: string; url: string }>,
  faqs: Array<{ question: string; answer: string }>
) {
  return [
    webAppSchema(toolName, toolDescription, toolPath),
    breadcrumbSchema(breadcrumbs),
    faqSchema(faqs),
  ];
}
