const client = require('../lib/sanityClient');
const { verifyToken } = require('../lib/auth');

const LIST_QUERY = `*[_type == "artwork"] | order(_createdAt desc){
  "id": _id,
  title,
  "src": coalesce(image.asset->url, imageUrl)
}`;

module.exports = async (req, res) => {
  // ---------- GET: public, anyone can list artworks ----------
  if (req.method === 'GET') {
    try {
      const artworks = await client.fetch(LIST_QUERY);
      return res.status(200).json(artworks);
    } catch (err) {
      console.error('GET /api/artworks failed:', err);
      return res.status(500).json({ error: 'Failed to load artworks' });
    }
  }

  // ---------- POST: admin only, create a new artwork ----------
  if (req.method === 'POST') {
    const token = req.headers['x-admin-token'];
    if (!verifyToken(token)) {
      return res.status(401).json({ error: 'Not authorized' });
    }

    const { title, imageBase64, contentType, filename, imageUrl } = req.body || {};

    if (!imageBase64 && !imageUrl) {
      return res.status(400).json({ error: 'Provide either imageBase64 or imageUrl' });
    }

    try {
      const doc = {
        _type: 'artwork',
        title: title && title.trim() ? title.trim() : 'Untitled',
      };

      if (imageBase64) {
        // Local-file path: decode the data URL / base64 string sent by the
        // browser and upload the raw bytes to Sanity's asset pipeline.
        const base64Data = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        const buffer = Buffer.from(base64Data, 'base64');

        const asset = await client.assets.upload('image', buffer, {
          filename: filename || 'artwork.jpg',
          contentType: contentType || 'image/jpeg',
        });

        doc.image = { _type: 'image', asset: { _type: 'reference', _ref: asset._id } };
      } else {
        // Hosted-URL path: store the external URL directly, no asset upload.
        doc.imageUrl = imageUrl;
      }

      const created = await client.create(doc);

      const src = imageBase64
        ? (await client.fetch(`*[_id == $id][0].image.asset->url`, { id: created._id }))
        : imageUrl;

      return res.status(201).json({ id: created._id, title: doc.title, src });
    } catch (err) {
      console.error('POST /api/artworks failed:', err);
      return res.status(500).json({ error: 'Failed to create artwork' });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
};
