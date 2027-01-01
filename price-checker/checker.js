
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const PRODUCTS_FILE = path.join(ROOT, "products.json");
const PRICES_FILE = path.join(ROOT, "prices.json");

const STORE_CONNECTORS = {
  amazon: "./amazon",
  flipkart: "./flipkart",
  myntra: "./myntra"
};

function loadJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function loadConnector(store) {
  try {
    return require(STORE_CONNECTORS[store]);
  } catch {
    return null;
  }
}

async function checkPrices() {
  const products = loadJson(PRODUCTS_FILE);
  const priceData = loadJson(PRICES_FILE);

  let updated = 0;
  let skipped = 0;

  for (const item of priceData.products) {
    const store = item.store;
    const connector = loadConnector(store);

    if (!connector || typeof connector.checkPrice !== "function") {
      console.log(`No active connector for ${store}: ${item.id}`);
      skipped++;
      continue;
    }

    const storeSettings = priceData.stores[store];

    if (!storeSettings || storeSettings.enabled !== true) {
      console.log(`Store not enabled: ${store}`);
      skipped++;
      continue;
    }

    if (!item.marketplaceProductId) {
      console.log(`Missing marketplace ID: ${item.id}`);
      skipped++;
      continue;
    }

    try {
      const result = await connector.checkPrice(item);

      if (
        !result ||
        !Number.isFinite(result.currentPrice) ||
        result.currentPrice <= 0
      ) {
        throw new Error("Invalid price result");
      }

      const originalPrice = Number(result.originalPrice);

      item.currentPrice = result.currentPrice;

      item.originalPrice =
        Number.isFinite(originalPrice) && originalPrice > 0
          ? originalPrice
          : null;

      item.discount =
        item.originalPrice && item.originalPrice > item.currentPrice
          ? Math.round(
              ((item.originalPrice - item.currentPrice) /
                item.originalPrice) * 100
            )
          : null;

      item.lastChecked = new Date().toISOString();
      item.status = "verified";

      updated++;

      console.log(`Updated ${item.id}: ₹${item.currentPrice}`);
    } catch (error) {
      console.error(`Price check failed for ${item.id}:`, error.message);

      // Keep the last verified price.
      item.status = "check_failed";
      item.lastChecked = new Date().toISOString();
    }
  }

  priceData.lastUpdated = new Date().toISOString();

  fs.writeFileSync(
    PRICES_FILE,
    JSON.stringify(priceData, null, 2) + "\n"
  );

  console.log("Price checking finished.");
  console.log(`Updated: ${updated}`);
  console.log(`Skipped: ${skipped}`);
}

checkPrices().catch(error => {
  console.error("Price checker stopped:", error);
  process.exit(1);
});
