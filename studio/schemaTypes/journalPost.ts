import { defineField, defineType } from "sanity";

export const journalPost = defineType({
  name: "journalPost",
  title: "Article",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Titre", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title" },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "date", title: "Date", type: "date", validation: (rule) => rule.required() }),
    defineField({ name: "excerpt", title: "Chapô", type: "text", rows: 3, validation: (rule) => rule.required() }),
    defineField({
      name: "body",
      title: "Texte (markdown)",
      type: "text",
      rows: 16,
      description: "Markdown simple : titres ##, listes -, emphase *italique* et **gras**.",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "date" },
  },
});
