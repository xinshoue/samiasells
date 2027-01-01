
const STORE_LOGOS = {
  amazon: "./assets/images/stores/amazon.png",
  flipkart: "./assets/images/stores/flipkart.png",
  myntra: "./assets/images/stores/myntra.png"
};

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

    // Create product card
    function createProductCard(product) {
      const card = document.createElement("article");
      card.className = "product";

      const imageBox = document.createElement("div");
      imageBox.className = "product-image";

      if (product.image) {
        const img = document.createElement("img");
        img.src = product.image;
        img.alt = product.name;
        img.loading = "lazy";
        imageBox.appendChild(img);
      } else {
        imageBox.textContent = "Product image";
      }

      const info = document.createElement("div");
      info.className = "product-info";

      if (product.deal === true) {
        const deal = document.createElement("span");
        deal.textContent = "DEAL";
        deal.style.display = "inline-block";
        deal.style.background = "#E8F7ED";
        deal.style.color = "#18743B";
        deal.style.padding = "4px 9px";
        deal.style.borderRadius = "5px";
        deal.style.fontSize = "12px";
        deal.style.fontWeight = "bold";
        info.appendChild(deal);
      }

      const category = document.createElement("span");
      category.className = "product-category";
      category.textContent = (product.categories || []).join(" • ");

      const name = document.createElement("h3");
      name.textContent = product.name;

      const description = document.createElement("p");
      description.textContent = product.description || "";

      info.append(category, name, description);

      // Store logo and name
      const store = (product.store || "Other").trim();

      const storeBox = document.createElement("div");
      storeBox.className = "product-store";
      storeBox.style.display = "flex";
      storeBox.style.alignItems = "center";
      storeBox.style.gap = "7px";
      storeBox.style.marginTop = "10px";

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

      storeBox.appendChild(storeName);
      info.appendChild(storeBox);

      // Price
      
const currentPrice = Number(
  String(product.price || "").replace(/[^\d.]/g, "")
);

const originalPrice = Number(
  String(product.originalPrice || "").replace(/[^\d.]/g, "")
);

if (product.price) {
  const priceBox = document.createElement("div");

  priceBox.style.marginTop = "12px";

  if (originalPrice > currentPrice && currentPrice > 0) {
    const discount = Math.round(
      ((originalPrice - currentPrice) / originalPrice) * 100
    );

    const savings = originalPrice - currentPrice;

    const oldPrice = document.createElement("span");
    oldPrice.textContent = product.originalPrice;
    oldPrice.style.textDecoration = "line-through";
    oldPrice.style.color = "#777";
    oldPrice.style.marginRight = "9px";

    const newPrice = document.createElement("strong");
    newPrice.textContent = product.price;
    newPrice.style.color = "#00804A";
    newPrice.style.fontSize = "21px";

    const discountLabel = document.createElement("span");
    discountLabel.textContent = discount + "% OFF";
    discountLabel.style.display = "inline-block";
    discountLabel.style.background = "#E8F7ED";
    discountLabel.style.color = "#18743B";
    discountLabel.style.padding = "5px 8px";
    discountLabel.style.borderRadius = "5px";
    discountLabel.style.fontSize = "12px";
    discountLabel.style.fontWeight = "bold";
    discountLabel.style.marginTop = "8px";

    const savingText = document.createElement("p");
    savingText.textContent =
      "You save ₹" + savings.toLocaleString("en-IN", {
        maximumFractionDigits: 2
      });

    savingText.style.color = "#18743B";
    savingText.style.fontSize = "13px";
    savingText.style.fontWeight = "600";

    priceBox.append(oldPrice, newPrice, discountLabel, savingText);
  } else {
    const newPrice = document.createElement("strong");
    newPrice.textContent = product.price;
    newPrice.style.fontSize = "21px";
    newPrice.style.color = "#00804A";

    priceBox.appendChild(newPrice);
  }

  info.appendChild(priceBox);
}


      // Affiliate button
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

    // FEATURED PRODUCTS
    const toolbar = document.createElement("div");
    toolbar.className = "product-filters";

    toolbar.style.display = "flex";
    toolbar.style.flexWrap = "wrap";
    toolbar.style.gap = "10px";
    toolbar.style.marginBottom = "20px";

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

    [storeFilter, dealFilter].forEach(select => {
      select.style.padding = "10px";
      select.style.border = "1px solid #E5EAF2";
      select.style.borderRadius = "8px";
      select.style.background = "#FFFFFF";
      select.style.color = "#172033";
    });

    toolbar.append(storeFilter, dealFilter);
    container.parentNode.insertBefore(toolbar, container);

    function renderFeaturedProducts() {
      const selectedStore = storeFilter.value;
      const selectedDeal = dealFilter.value;

      const filtered = featuredProducts.filter(product => {
        const matchesStore =
          selectedStore === "all" ||
          (product.store || "").toLowerCase() === selectedStore;

        const matchesDeal =
          selectedDeal === "all" ||
          product.deal === true;

        return matchesStore && matchesDeal;
      });

      container.innerHTML = "";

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
      dealContainer.innerHTML = "";

      if (dealProducts.length === 0) {
        dealContainer.textContent = "No deals available right now. Check back soon!";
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
