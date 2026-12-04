import { defineArrayMember, defineField, defineType } from "sanity";

export const studio = defineType({
  name: "studio",
  title: "Atelier",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Titre", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "lead", title: "Chapô", type: "text", rows: 3, validation: (rule) => rule.required() }),
    defineField({
      name: "manifesto",
      title: "Manifeste",
      type: "array",
      of: [defineArrayMember({ type: "text" })],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "address",
      title: "Adresse",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({ name: "email", title: "Email", type: "string", validation: (rule) => rule.required().email() }),
    defineField({ name: "zone", title: "Zone d’intervention", type: "text", rows: 3 }),
    defineField({ name: "founded", title: "Année de fondation", type: "number" }),
    defineField({
      name: "team",
      title: "Associés",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "name", title: "Nom", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "role", title: "Rôle", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "bio", title: "Bio", type: "text", rows: 3, validation: (rule) => rule.required() }),
            defineField({ name: "initial", title: "Initiales", type: "string", validation: (rule) => rule.required().max(3) }),
          ],
        }),
      ],
    }),
    defineField({
      name: "refusals",
      title: "Ce que l’atelier ne prend pas",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "title", title: "Titre", type: "string" }),
            defineField({ name: "text", title: "Texte", type: "text", rows: 3 }),
          ],
        }),
      ],
    }),
  ],
});
