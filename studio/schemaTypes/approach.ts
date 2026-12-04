import { defineArrayMember, defineField, defineType } from "sanity";

export const approach = defineType({
  name: "approach",
  title: "Démarche",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Titre", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "lead", title: "Chapô", type: "text", rows: 3, validation: (rule) => rule.required() }),
    defineField({
      name: "steps",
      title: "Étapes",
      type: "array",
      validation: (rule) => rule.required().length(4),
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "number", title: "Numéro", type: "string" }),
            defineField({ name: "title", title: "Titre", type: "string" }),
            defineField({ name: "text", title: "Texte", type: "text", rows: 4 }),
            defineField({ name: "duration", title: "Durée", type: "string" }),
          ],
        }),
      ],
    }),
  ],
});
