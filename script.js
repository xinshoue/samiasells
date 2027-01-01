
const STORE_LOGOS = {
  amazon: "./assets/images/stores/amazon.png",
  flipkart: "./assets/images/stores/flipkart.png",
  myntra: "./assets/images/stores/myntra.png"
};

function createStoreLabel(storeName) {
  const store = (storeName || "Other").trim();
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

  const label = document.createElement("span");
  label.textContent = store;
  label.style.fontSize = "13px";

  storeBox.appendChild(label);

  return storeBox;
}

async function loadProducts() {
  const container = document.querySelector("#products .products");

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

    container.innerHTML = "";

    activeProducts.forEach(product => {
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

      const category = document.createElement("span");
      category.className = "product-category";
      category.textContent = (product.categories || []).join(" • ");

      const name = document.createElement("h3");
      name.textContent = product.name;

      const description = document.createElement("p");
      description.textContent = product.description || "";

      info.append(category, name, description);

      // Store logo and name
      info.appendChild(createStoreLabel(product.store));

      if (product.price) {
        const price = document.createElement("p");
        price.textContent = "Price: " + product.price;
        info.appendChild(price);
      }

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
      container.appendChild(card);
    });

    if (activeProducts.length === 0) {
      container.textContent = "Products coming soon!";
    }

  } catch (error) {
    console.error(error);
    container.textContent = "Unable to load products.";
  }
}

loadProducts();
