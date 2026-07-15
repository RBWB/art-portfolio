const { createClient } = require('@sanity/client');

// This client runs ONLY inside serverless functions (never shipped to the
// browser), so it's safe to use a write-enabled API token here.
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_TOKEN, // write token, server-side only
  useCdn: false, // always read fresh data, not the (slightly delayed) CDN cache
});

module.exports = client;
