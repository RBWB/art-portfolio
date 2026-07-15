const client = require('../../lib/sanityClient');
const { verifyToken } = require('../../lib/auth');

module.exports = async (req, res) => {
  if (req.method !== 'DELETE') {
    res.setHeader('Allow', 'DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const token = req.headers['x-admin-token'];
  if (!verifyToken(token)) {
    return res.status(401).json({ error: 'Not authorized' });
  }

  const { id } = req.query;
  if (!id) {
    return res.status(400).json({ error: 'Missing artwork id' });
  }

  try {
    // Note: this deletes the artwork document but leaves the underlying
    // image asset in your Sanity dataset (harmless — Sanity can clean up
    // unused assets later from the Studio if you ever add one).
    await client.delete(id);
    return res.status(200).json({ deleted: id });
  } catch (err) {
    console.error(`DELETE /api/artworks/${id} failed:`, err);
    return res.status(500).json({ error: 'Failed to delete artwork' });
  }
};
