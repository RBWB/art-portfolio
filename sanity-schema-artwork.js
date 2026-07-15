/**
 * This file is NOT required for the site or API to work — the serverless
 * functions write documents of type "artwork" straight to Sanity's Content
 * Lake, which accepts any document shape without a schema being deployed.
 *
 * It's provided in case you later want Sanity's own visual editor (Studio)
 * as a second way to manage artworks. To use it:
 *   1. In a separate folder, run: npm create sanity@latest
 *   2. Choose "Use an existing project" and pick this same project + dataset
 *   3. Replace the generated schema file with this one (or add it to your
 *      schemaTypes array)
 */
export default {
  name: 'artwork',
  title: 'Artwork',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Title',
      type: 'string',
    },
    {
      name: 'image',
      title: 'Image (uploaded)',
      type: 'image',
      options: { hotspot: true },
    },
    {
      name: 'imageUrl',
      title: 'Image URL (external, e.g. ImgBB/Imgur)',
      type: 'url',
      description: 'Only used when the artwork was added via a hosted URL instead of a direct upload.',
    },
  ],
  preview: {
    select: { title: 'title', media: 'image' },
  },
};
