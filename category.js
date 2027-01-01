
async function loadCategoryProducts() {
  const category = document.body.dataset.category;
  const container = document.getElementById("categoryProducts");

  if (!category || !container) return;

  try {
    const response = await fetch("../products.json");

    if (!response.ok) throw new Error("Products unavailable");

    const products = await response.json();

    const filtered = products.filter(product =>
      product.active &&
      (product.categories || []).includes(category)
    );

    container.innerHTML = "";

    if (filtered.length === 0) {
      container.textContent = "Products coming soon!";
      return;
    }

    filtered.forEach(product => {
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

      const name = document.createElement("h3");
      name.textContent = product.name;

      const description = document.createElement("p");
      description.textContent = product.description || "";

      info.append(name, description);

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
        link.textContent = "View Product";
        info.appendChild(link);
      }

      card.append(imageBox, info);
      container.appendChild(card);
    });

  } catch (error) {
    console.error(error);
    container.textContent = "Unable to load products.";
  }
}

loadCategoryProducts();
