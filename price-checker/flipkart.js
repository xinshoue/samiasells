
async function checkPrice(product) {
  if (!process.env.FLIPKART_API_KEY) {
    throw new Error("Flipkart API credentials are not configured");
  }

  // Official Flipkart price-data integration
  // will be added when authorised access is available.
  throw new Error("Flipkart price integration is not activated yet");
}

module.exports = { checkPrice };
