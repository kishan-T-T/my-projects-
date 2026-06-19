import { useEffect } from "react";
import { useLocation } from "react-router-dom";

interface SEOProps {
  title: string;
  description: string;
  keywords?: string;
  ogType?: string;
  ogImage?: string;
}

export default function SEO({
  title,
  description,
  keywords = "UK Travels, cab booking Udupi, taxi service Manipal, tour packages Karnataka, car rental Udupi, travel agency Udupi, Mangalore airport taxi, Murudeshwar tour, Udupi temple travel, car hire Manipal",
  ogType = "website",
  ogImage = "/logo.jpeg"
}: SEOProps) {
  const location = useLocation();
  const canonicalUrl = `https://UKtravels.org${location.pathname}`;

  useEffect(() => {
    // 1. Update document title
    document.title = `${title} | UK Travels`;

    // 2. Update/Create Meta Description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.setAttribute("name", "description");
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute("content", description);

    // 3. Update/Create Meta Keywords
    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement("meta");
      metaKeywords.setAttribute("name", "keywords");
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.setAttribute("content", keywords);

    // 4. Update/Create Canonical Link
    let linkCanonical = document.querySelector('link[rel="canonical"]');
    if (!linkCanonical) {
      linkCanonical = document.createElement("link");
      linkCanonical.setAttribute("rel", "canonical");
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.setAttribute("href", canonicalUrl);

    // 5. Update Open Graph Meta Tags
    const ogTags = {
      "og:title": title,
      "og:description": description,
      "og:type": ogType,
      "og:url": canonicalUrl,
      "og:image": ogImage,
      "og:site_name": "Umesh Krishna Travels",
    };

    Object.entries(ogTags).forEach(([property, content]) => {
      let tag = document.querySelector(`meta[property="${property}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute("property", property);
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", content);
    });

    // 6. Update Twitter Meta Tags
    const twitterTags = {
      "twitter:card": "summary_large_image",
      "twitter:title": title,
      "twitter:description": description,
      "twitter:image": ogImage,
    };

    Object.entries(twitterTags).forEach(([name, content]) => {
      let tag = document.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute("name", name);
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", content);
    });
  }, [title, description, keywords, ogType, ogImage, canonicalUrl]);

  return null;
}
