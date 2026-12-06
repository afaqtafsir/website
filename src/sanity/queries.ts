import { defineQuery } from "groq";

const IMAGE_FRAGMENT = /* groq */ `
  asset->{
    _id,
    url,
    metadata {
      lqip,
      dimensions { width, height, aspectRatio }
    }
  },
  alt,
  caption,
  hotspot,
  crop
`;

const ARTICLE_CARD_FIELDS = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  subheadline,
  excerpt,
  publishedAt,
  heroSlot,
  isFeatured,
  featuredImage {
    ${IMAGE_FRAGMENT}
  },
  "authors": authors[]->{
    _id,
    name,
    "slug": slug.current,
    affiliation,
    bio,
    avatar {
      ${IMAGE_FRAGMENT}
    }
  },
  "categories": categories[]->{
    _id,
    title,
    "slug": slug.current
  },
  "tags": tags[]->{
    _id,
    title,
    "slug": slug.current
  },
  "wordCount": count(string::split(pt::text(body), " "))
`;

export const SITE_SETTINGS_QUERY = defineQuery(/* groq */ `
  *[_id == "siteSettings"][0]{
    siteTitle,
    siteTagline,
    siteSubtagline,
    primaryNav[]{
      _key,
      label,
      url,
      openInNewTab
    }
  }
`);

export const ALL_ARTICLES_QUERY = defineQuery(/* groq */ `
  *[_type == "article" && defined(slug.current)] | order(publishedAt desc){
    ${ARTICLE_CARD_FIELDS}
  }
`);

export const ARTICLE_BY_SLUG_QUERY = defineQuery(/* groq */ `
  *[_type == "article" && slug.current == $slug][0]{
    ${ARTICLE_CARD_FIELDS},
    _updatedAt,
    body[]{
      ...,
      _type == "image" => {
        ${IMAGE_FRAGMENT}
      }
    }
  }
`);

export const ALL_ARTICLE_SLUGS_QUERY = defineQuery(/* groq */ `
  *[_type == "article" && defined(slug.current)]{
    "slug": slug.current
  }
`);

export const ALL_PAGES_QUERY = defineQuery(/* groq */ `
  *[_type == "page" && defined(slug.current)]{
    _id,
    title,
    "slug": slug.current,
    body[]{
      ...,
      _type == "image" => {
        ${IMAGE_FRAGMENT}
      }
    }
  }
`);

export const PAGE_BY_SLUG_QUERY = defineQuery(/* groq */ `
  *[_type == "page" && slug.current == $slug][0]{
    _id,
    title,
    "slug": slug.current,
    body[]{
      ...,
      _type == "image" => {
        ${IMAGE_FRAGMENT}
      }
    }
  }
`);

export const ALL_CATEGORIES_QUERY = defineQuery(/* groq */ `
  *[_type == "category" && defined(slug.current)] | order(title asc){
    _id,
    title,
    "slug": slug.current,
    description
  }
`);

export const ARTICLES_BY_CATEGORY_QUERY = defineQuery(/* groq */ `
  *[_type == "article" && defined(slug.current) && $categoryId in categories[]._ref] | order(publishedAt desc){
    ${ARTICLE_CARD_FIELDS}
  }
`);

export const ALL_TAGS_QUERY = defineQuery(/* groq */ `
  *[_type == "tag" && defined(slug.current)] | order(title asc){
    _id,
    title,
    "slug": slug.current
  }
`);

export const ARTICLES_BY_TAG_QUERY = defineQuery(/* groq */ `
  *[_type == "article" && defined(slug.current) && $tagId in tags[]._ref] | order(publishedAt desc){
    ${ARTICLE_CARD_FIELDS}
  }
`);

export const ALL_AUTHORS_QUERY = defineQuery(/* groq */ `
  *[_type == "author" && defined(slug.current)]{
    _id,
    name,
    "slug": slug.current,
    affiliation,
    bio,
    avatar {
      ${IMAGE_FRAGMENT}
    },
    "articleCount": count(*[_type == "article" && defined(slug.current) && references(^._id)])
  } | order(articleCount desc, name asc)
`);

export const ARTICLES_BY_AUTHOR_QUERY = defineQuery(/* groq */ `
  *[_type == "article" && defined(slug.current) && $authorId in authors[]._ref] | order(publishedAt desc){
    ${ARTICLE_CARD_FIELDS}
  }
`);
