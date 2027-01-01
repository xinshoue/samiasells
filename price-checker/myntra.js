
async function checkPrice(product) {
  if (!process.env.MYNTRA_API_KEY) {
    throw new Error("Myntra API credentials are not configured");
  }

  // Official Myntra price-data integration
  // will be added when authorised access is available.
  throw new Error("Myntra price integration is not activated yet");
}

module.exports = { checkPrice };
