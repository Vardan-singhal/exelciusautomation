export const pageFields = {
  page_name: "Page name", heading: "Page heading", page_group: "Page group", subtitle: "Subtitle",
  banner_image: "Banner image", product_image: "Product image", content: "Description",
  features: "Features, one per line", meta_title: "Meta title", meta_description: "Meta description",
  meta_keywords: "Meta keywords", canonical_url: "Canonical URL",
  og_title: "Open Graph title", og_description: "Open Graph description", og_image: "Open Graph image",
  robots: "Robots directive", schema_type: "Schema type", custom_head_tags: "Custom meta tags",
  show_in_nav: "Show in navigation", nav_order: "Navigation order",
};

export const blogFields = {
  title: "Post title", admin_name: "Author", blog_date: "Publication date", category_id: "Category",
  featured_image: "Featured image", content: "Description", meta_title: "Meta title",
  meta_description: "Meta description", meta_keywords: "Meta keywords", canonical_url: "Canonical URL",
};

export const contactFields = {
  phone_primary: "Primary phone", phone_secondary: "Secondary phone", whatsapp_number: "WhatsApp number",
  email_sales: "Sales email", email_support: "Support email", address: "Address", working_hours: "Working hours",
  facebook_url: "Facebook URL", instagram_url: "Instagram URL", linkedin_url: "LinkedIn URL",
  twitter_url: "X / Twitter URL", youtube_url: "YouTube URL", contact_banner: "Contact banner",
  contact_heading: "Contact heading", contact_intro: "Contact introduction", map_embed_url: "Map embed URL", map_link: "Map link",
};

export const fixedPages = new Set(["", "about-us", "blogs", "contact", "career", "gallery", "sitemap.html"]);
