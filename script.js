
const STORE_LOGOS = {
  amazon: "./assets/images/stores/amazon.png",
  flipkart: "./assets/images/stores/flipkart.png",
  myntra: "./assets/images/stores/myntra.png"
};

// Convert prices such as ₹2,533.47 into numbers.
function parsePrice(value) {
  if (!value) return 0;

  const cleaned = String(value).replace(/[^\d.]/g, "");
  const number = Number(cleaned);

  return Number.isFinite(number) ? number : 0;
}

// Format savings in Indian currency.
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

    const products = await response.json();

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

      card.style.background = "#FFFFFF";
      card.style.border = "1px solid #E5EAF2";
      card.style.borderRadius = "14px";
      card.style.overflow = "hidden";
      card.style.height = "100%";

      // Product image
      const imageBox = document.createElement("div");
      imageBox.className = "product-image";

      imageBox.style.background = "#F3F6FC";
      imageBox.style.height = "190px";
      imageBox.style.display = "flex";
      imageBox.style.alignItems = "center";
      imageBox.style.justifyContent = "center";
      imageBox.style.padding = "12px";

      if (product.image) {
        const img = document.createElement("img");

        img.src = product.image;
        img.alt = product.name || "Product image";
        img.loading = "lazy";

        img.style.width = "100%";
        img.style.height = "100%";
        img.style.objectFit = "contain";

        img.onerror = () => {
          img.remove();
          imageBox.textContent = "Image unavailable";
        };

        imageBox.appendChild(img);
      } else {
        imageBox.textContent = "Product image coming soon";
        imageBox.style.color = "#8993A5";
        imageBox.style.fontSize = "13px";
      }

      // Product information
      const info = document.createElement("div");
      info.className = "product-info";

      info.style.padding = "16px";

      // Deal badge
      if (product.deal === true) {
        const deal = document.createElement("span");

        deal.textContent = "DEAL";
        deal.style.display = "inline-block";
        deal.style.background = "#E8F7ED";
        deal.style.color = "#18743B";
        deal.style.padding = "5px 10px";
        deal.style.borderRadius = "5px";
        deal.style.fontSize = "11px";
        deal.style.fontWeight = "700";
        deal.style.marginBottom = "10px";

        info.appendChild(deal);
      }

      // Category
      const category = document.createElement("span");

      category.className = "product-category";

      category.textContent = (product.categories || [])
        .map(item => String(item).replace(/-/g, " "))
        .join(" • ");

      category.style.display = "block";
      category.style.color = "#687386";
      category.style.fontSize = "12px";
      category.style.marginBottom = "7px";
      category.style.textTransform = "capitalize";

      // Product name
      const name = document.createElement("h3");

      name.textContent = product.name || "Unnamed product";
      name.style.color = "#172033";
      name.style.fontSize = "16px";
      name.style.lineHeight = "1.4";
      name.style.margin = "0 0 8px";

      // Description
      const description = document.createElement("p");

      description.textContent = product.description || "";
      description.style.color = "#687386";
      description.style.fontSize = "13px";
      description.style.lineHeight = "1.5";
      description.style.margin = "0";

      info.append(category, name, description);

      // Store logo and name
      const store = (product.store || "Other").trim();

      const storeBox = document.createElement("div");

      storeBox.className = "product-store";

      storeBox.style.display = "flex";
      storeBox.style.alignItems = "center";
      storeBox.style.gap = "7px";
      storeBox.style.marginTop = "14px";

      const logoPath = STORE_LOGOS[store.toLowerCase()];

      if (logoPath) {
        const logo = document.createElement("img");

        logo.src = logoPath;
        logo.alt = store + " logo";

        logo.style.width = "24px";
        logo.style.height = "24px";
        logo.style.objectFit = "contain";

        logo.onerror = () => logo.remove();

        storeBox.appendChild(logo);
      }

      const storeName = document.createElement("span");

      storeName.textContent = store;
      storeName.style.fontSize = "13px";
      storeName.style.color = "#687386";

      storeBox.appendChild(storeName);
      info.appendChild(storeBox);

      // PRICE AND DISCOUNT
      const currentPrice = parsePrice(product.price);
      const originalPrice = parsePrice(product.originalPrice);

      if (product.price) {
        const priceBox = document.createElement("div");

        priceBox.style.marginTop = "14px";

        // Show discount only when both prices are valid.
        if (
          currentPrice > 0 &&
          originalPrice > currentPrice
        ) {
          const discount = Math.round(
            ((originalPrice - currentPrice) / originalPrice) * 100
          );

          const savings = originalPrice - currentPrice;

          const oldPrice = document.createElement("span");

          oldPrice.textContent = product.originalPrice;
          oldPrice.style.textDecoration = "line-through";
          oldPrice.style.color = "#8993A5";
          oldPrice.style.fontSize = "13px";
          oldPrice.style.marginRight = "9px";

          const newPrice = document.createElement("strong");

          newPrice.textContent = product.price;
          newPrice.style.color = "#00804A";
          newPrice.style.fontSize = "21px";
          newPrice.style.display = "block";
          newPrice.style.marginTop = "5px";

          const discountLabel = document.createElement("span");

          discountLabel.textContent = discount + "% OFF";
          discountLabel.style.display = "inline-block";
          discountLabel.style.background = "#E8F7ED";
          discountLabel.style.color = "#18743B";
          discountLabel.style.padding = "5px 8px";
          discountLabel.style.borderRadius = "5px";
          discountLabel.style.fontSize = "12px";
          discountLabel.style.fontWeight = "700";
          discountLabel.style.marginTop = "8px";

          const savingText = document.createElement("p");

          savingText.textContent =
            "You save " + formatSavings(savings);

          savingText.style.color = "#18743B";
          savingText.style.fontSize = "13px";
          savingText.style.fontWeight = "600";
          savingText.style.margin = "7px 0 0";

          priceBox.append(
            oldPrice,
            newPrice,
            discountLabel,
            savingText
          );
        } else {
          const newPrice = document.createElement("strong");

          newPrice.textContent = product.price;
          newPrice.style.fontSize = "21px";
          newPrice.style.color = "#00804A";

          priceBox.appendChild(newPrice);
        }

        info.appendChild(priceBox);
      }

      // BUY NOW BUTTON
      if (product.affiliateLink) {
        const link = document.createElement("a");

        link.className = "product-btn";
        link.href = product.affiliateLink;
        link.target = "_blank";
        link.rel = "nofollow sponsored noopener";
        link.textContent = "Buy Now";

        link.style.display = "block";
        link.style.textAlign = "center";
        link.style.background = "#0053E6";
        link.style.color = "#FFFFFF";
        link.style.padding = "11px 14px";
        link.style.borderRadius = "8px";
        link.style.textDecoration = "none";
        link.style.fontWeight = "600";
        link.style.fontSize = "14px";
        link.style.marginTop = "16px";

        info.appendChild(link);
      }

      card.append(imageBox, info);

      return card;
    }

    // FEATURED PRODUCTS FILTERS

    // Remove an old toolbar if the function runs again.
    const oldToolbar = container.parentNode.querySelector(
      ":scope > .product-filters"
    );

    if (oldToolbar) {
      oldToolbar.remove();
    }

    const toolbar = document.createElement("div");

    toolbar.className = "product-filters";

    toolbar.style.display = "flex";
    toolbar.style.flexWrap = "wrap";
    toolbar.style.gap = "10px";
    toolbar.style.marginBottom = "20px";

    // Store filter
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

    // Deal filter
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

    [storeFilter, dealFilter].forEach(select => {
      select.style.padding = "10px 12px";
      select.style.border = "1px solid #E5EAF2";
      select.style.borderRadius = "8px";
      select.style.background = "#FFFFFF";
      select.style.color = "#172033";
      select.style.fontSize = "14px";
    });

    toolbar.append(storeFilter, dealFilter);

    container.parentNode.insertBefore(toolbar, container);

    // Render featured products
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
