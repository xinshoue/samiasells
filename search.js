
const searchInput = document.getElementById("searchInput");
const searchForm = document.getElementById("searchForm");
const results = document.getElementById("searchResults");

const params = new URLSearchParams(window.location.search);
const initialQuery = params.get("q") || "";

searchInput.value = initialQuery;

// No-results styling
const style = document.createElement("style");
style.textContent = `
  .no-results {
    grid-column: 1 / -1;
    text-align: center;
    background: #172033;
    color: white;
    border-radius: 14px;
    padding: 35px 20px;
    max-width: 550px;
    width: 100%;
    box-sizing: border-box;
    margin: 20px auto;
  }

  .no-results img {
    width: 190px;
    max-width: 70%;
    height: 180px;
    object-fit: contain;
    margin: 15px auto;
  }

  .no-results h2 {
    font-size: 25px;
    margin-bottom: 10px;
  }

  .no-results p {
    color: #b9c5d8;
    line-height: 1.6;
  }

  .no-results a {
    display: inline-block;
    background: #0053E6;
    color: white;
    text-decoration: none;
    padding: 11px 20px;
    border-radius: 7px;
    margin-top: 12px;
  }
`;
document.head.appendChild(style);

async function searchProducts(query) {
  results.innerHTML = "";

  const term = query.trim().toLowerCase();

  if (!term) {
    results.textContent = "Enter a product name to search.";
    return;
  }

  try {
    const response = await fetch("./products.json");

    if (!response.ok) {
      throw new Error("Could not load products");
    }

    const products = await response.json();

    const matches = products.filter(product => {
      if (!product.active) return false;

      const searchableText = [
        product.name || "",
        product.description || "",
        ...(product.tags || []),
        ...(product.categories || [])
      ].join(" ").toLowerCase();

      return searchableText.includes(term);
    });

    if (matches.length === 0) {
      results.innerHTML = `
        <div class="no-results">
          <img
            src="assets/images/no-results.png"
            alt="Friendly robot looking for products"
          >
          <h2>Oops! Nothing here.</h2>
          <p>We couldn't find products matching your search.</p>
          <p>Try another search or explore our categories.</p>
          <a href="index.html">Explore SamiaSells</a>
        </div>
      `;
      return;
    }

    matches.forEach(product => {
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
      results.appendChild(card);
    });

  } catch (error) {
    console.error(error);
    results.textContent = "Unable to load products. Please try again.";
  }
}

searchForm.addEventListener("submit", event => {
  event.preventDefault();

  const query = searchInput.value.trim();

  history.replaceState(
    null,
    "",
    "?q=" + encodeURIComponent(query)
  );

  searchProducts(query);
});

if (initialQuery) {
  searchProducts(initialQuery);
} else {
  results.textContent = "Enter a product name to search.";
}
