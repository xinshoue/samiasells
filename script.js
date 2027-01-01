
const STORE_LOGOS = {
  amazon: "./assets/images/stores/amazon.png",
  flipkart: "./assets/images/stores/flipkart.png",
  myntra: "./assets/images/stores/myntra.png"
};

function parsePrice(value) {
  if (!value) return 0;

  const number = Number(
    String(value).replace(/[^\d.]/g, "")
  );

  return Number.isFinite(number) ? number : 0;
}

function formatSavings(amount) {
  return "₹" + amount.toLocaleString("en-IN", {
    maximumFractionDigits: 2
  });
}

async function loadProducts() {
  const container = document.querySelector("#products .products");
  const dealContainer = document.getElementById("dealProducts");

  if (!container) return;

  try {
    const response = await fetch("./products.json");

if (!response.ok) {
  throw new Error("Could not load products");
}

let products = await response.json();

// Load the separate price database
try {
  const priceResponse = await fetch("./prices.json");

  if (priceResponse.ok) {
    const priceData = await priceResponse.json();

    const priceMap = new Map(
      (priceData.products || []).map(item => [
        item.id,
        item
      ])
    );

    products = products.map(product => {
      const updatedPrice = priceMap.get(product.id);

      // Only use successfully verified prices
      if (
        updatedPrice &&
        updatedPrice.status === "verified" &&
        Number(updatedPrice.currentPrice) > 0
      ) {
        return {
          ...product,
          price: "₹" + Number(updatedPrice.currentPrice).toLocaleString("en-IN"),
          originalPrice:
            Number(updatedPrice.originalPrice) > 0
              ? "₹" + Number(updatedPrice.originalPrice).toLocaleString("en-IN")
              : product.originalPrice
        };
      }

      return product;
    });
  }
} catch (priceError) {
  console.warn("Price database unavailable:", priceError);
}

    const activeProducts = products.filter(
      product => product.active === true
    );

    const featuredProducts = activeProducts.filter(
      product => product.featured === true
    );

    const dealProducts = activeProducts.filter(
      product => product.deal === true
    );

    // CREATE PRODUCT CARD
    function createProductCard(product) {
      const card = document.createElement("article");
      card.className = "product";

      // IMAGE
      const imageBox = document.createElement("div");
      imageBox.className = "product-image";

      if (product.image) {
        const img = document.createElement("img");

        img.src = product.image;
        img.alt = product.name || "Product image";
        img.loading = "lazy";

        img.onerror = () => {
          img.remove();
          imageBox.textContent = "Image unavailable";
        };

        imageBox.appendChild(img);
      } else {
        imageBox.textContent = "Product image coming soon";
      }

      // INFORMATION
      const info = document.createElement("div");
      info.className = "product-info";

      // DEAL BADGE
      if (product.deal === true) {
        const deal = document.createElement("span");

        deal.className = "product-deal";
        deal.textContent = "DEAL";

        info.appendChild(deal);
      }

      // CATEGORY
      const category = document.createElement("span");

      category.className = "product-category";

      category.textContent = (product.categories || [])
        .map(item => String(item).replace(/-/g, " "))
        .join(" • ");

      // NAME
      const name = document.createElement("h3");

      name.textContent = product.name || "Unnamed product";

      // DESCRIPTION
      const description = document.createElement("p");

      description.textContent = product.description || "";

      info.append(category, name, description);

      // STORE
      const store = (product.store || "Other").trim();

      const storeBox = document.createElement("div");
      storeBox.className = "product-store";

      const logoPath = STORE_LOGOS[store.toLowerCase()];

      if (logoPath) {
        const logo = document.createElement("img");

        logo.src = logoPath;
        logo.alt = store + " logo";
        logo.onerror = () => logo.remove();

        storeBox.appendChild(logo);
      }

      const storeName = document.createElement("span");

      storeName.textContent = store;

      storeBox.appendChild(storeName);
      info.appendChild(storeBox);

      // PRICE
      const currentPrice = parsePrice(product.price);
      const originalPrice = parsePrice(product.originalPrice);

      if (product.price) {
        const priceBox = document.createElement("div");
        priceBox.className = "product-price";

        if (
          currentPrice > 0 &&
          originalPrice > currentPrice
        ) {
          const discount = Math.round(
            ((originalPrice - currentPrice) / originalPrice) * 100
          );

          const savings = originalPrice - currentPrice;

          const oldPrice = document.createElement("span");
          oldPrice.className = "product-old-price";
          oldPrice.textContent = product.originalPrice;

          const newPrice = document.createElement("strong");
          newPrice.className = "product-new-price";
          newPrice.textContent = product.price;

          const discountLabel = document.createElement("span");
          discountLabel.className = "product-discount";
          discountLabel.textContent = discount + "% OFF";

          const savingText = document.createElement("p");
          savingText.className = "product-saving";
          savingText.textContent =
            "You save " + formatSavings(savings);

          priceBox.append(
            oldPrice,
            newPrice,
            discountLabel,
            savingText
          );
        } else {
          const newPrice = document.createElement("strong");

          newPrice.className = "product-new-price";
          newPrice.textContent = product.price;

          priceBox.appendChild(newPrice);
        }

        info.appendChild(priceBox);
      }

      // BUY NOW
      if (product.affiliateLink) {
        const link = document.createElement("a");

        link.className = "product-btn";
        link.href = product.affiliateLink;
        link.target = "_blank";
        link.rel = "nofollow sponsored noopener";
        link.textContent = "Buy Now";

        info.appendChild(link);
      }

      card.append(imageBox, info);

      return card;
    }

    // FEATURED PRODUCT FILTERS

    const existingToolbar = container.parentNode.querySelector(
      ":scope > .product-filters"
    );

    if (existingToolbar) {
      existingToolbar.remove();
    }

    const toolbar = document.createElement("div");
    toolbar.className = "product-filters";

    const storeFilter = document.createElement("select");
    storeFilter.setAttribute("aria-label", "Filter by store");

    [
      ["all", "All stores"],
      ["amazon", "Amazon"],
      ["flipkart", "Flipkart"],
      ["myntra", "Myntra"]
    ].forEach(([value, label]) => {
      const option = document.createElement("option");

      option.value = value;
      option.textContent = label;

      storeFilter.appendChild(option);
    });

    const dealFilter = document.createElement("select");
    dealFilter.setAttribute("aria-label", "Filter by deal");

    [
      ["all", "All products"],
      ["deals", "Deals only"]
    ].forEach(([value, label]) => {
      const option = document.createElement("option");

      option.value = value;
      option.textContent = label;

      dealFilter.appendChild(option);
    });

    toolbar.append(storeFilter, dealFilter);

    container.parentNode.insertBefore(toolbar, container);

    // RENDER FEATURED PRODUCTS
    function renderFeaturedProducts() {
      const selectedStore = storeFilter.value;
      const selectedDeal = dealFilter.value;

      const filtered = featuredProducts.filter(product => {
        const matchesStore =
          selectedStore === "all" ||
          (product.store || "").trim().toLowerCase() === selectedStore;

        const matchesDeal =
          selectedDeal === "all" ||
          product.deal === true;

        return matchesStore && matchesDeal;
      });

      container.replaceChildren();

      if (filtered.length === 0) {
        container.textContent = "No products found.";
        return;
      }

      filtered.forEach(product => {
        container.appendChild(createProductCard(product));
      });
    }

    storeFilter.addEventListener("change", renderFeaturedProducts);
    dealFilter.addEventListener("change", renderFeaturedProducts);

    renderFeaturedProducts();

    // DEALS SECTION
    if (dealContainer) {
      dealContainer.replaceChildren();

      if (dealProducts.length === 0) {
        dealContainer.textContent =
          "No deals available right now. Check back soon!";
      } else {
        dealProducts.forEach(product => {
          dealContainer.appendChild(createProductCard(product));
        });
      }
    }

  } catch (error) {
    console.error(error);

    container.textContent = "Unable to load products.";

    if (dealContainer) {
      dealContainer.textContent = "Unable to load deals.";
    }
  }
}

loadProducts();
