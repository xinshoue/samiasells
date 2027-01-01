
async function checkPrice(product) {
  if (!process.env.AMAZON_ACCESS_KEY ||
      !process.env.AMAZON_SECRET_KEY ||
      !process.env.AMAZON_PARTNER_TAG) {
    throw new Error("Amazon API credentials are not configured");
  }

  // Live Amazon API integration will be added
  // after Product Advertising API access is approved.
  throw new Error("Amazon API access is not activated yet");
}

module.exports = { checkPrice };
