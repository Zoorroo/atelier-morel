export const projectsQuery = /* groq */ `*[_type == "project" && defined(slug.current)] | order(year desc) {
  "slug": slug.current,
  title,
  category,
  kindLabel,
  location,
  department,
  year,
  surface,
  budgetRange,
  programme,
  mission,
  materials,
  energy,
  photosCredit,
  excerpt,
  paragraphs,
  featured,
  homeOrder,
  hero,
  card,
  gallery,
  plan
}`;

export const journalQuery = /* groq */ `*[_type == "journalPost" && defined(slug.current)] | order(date desc) {
  "slug": slug.current,
  title,
  date,
  excerpt,
  body
}`;

export const studioQuery = /* groq */ `*[_type == "studio"][0]{
  title,
  lead,
  manifesto,
  address,
  email,
  zone,
  founded,
  team,
  refusals
}`;

export const approachQuery = /* groq */ `*[_type == "approach"][0]{
  title,
  lead,
  steps
}`;
