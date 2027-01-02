
const searchInput = document.getElementById("searchInput");
const searchForm = document.getElementById("searchForm");
const results = document.getElementById("searchResults");

const params = new URLSearchParams(window.location.search);
const initialQuery = params.get("q") || "";

searchInput.value = initialQuery;

// New no-results design
const style = document.createElement("style");

style.textContent = `
  .no-results {
    grid-column: 1 / -1;
    width: 100%;
    max-width: 520px;
    margin: 35px auto;
    padding: 38px 25px;
    box-sizing: border-box;
    background: #F3F6FC;
    border: 1px solid #E5EBF5;
    border-radius: 18px;
    text-align: center;
    color: #172033;
  }

  .no-results .search-illustration {
    width: 76px;
    height: 76px;
    background: #E4EDFF;
    color: #0053E6;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 22px;
  }

  .no-results .search-illustration svg {
    width: 38px;
    height: 38px;
  }

  .no-results h2 {
    font-size: 25px;
    margin-bottom: 12px;
    letter-spacing: -0.5px;
  }

  .no-results p {
    color: #667085;
    font-size: 15px;
    line-height: 1.7;
    margin-bottom: 8px;
  }

  .no-results a {
    display: inline-block;
    background: #0053E6;
    color: white;
    text-decoration: none;
    padding: 13px 23px;
    border-radius: 9px;
    margin-top: 18px;
    font-weight: 600;
    transition: 0.2s;
  }

  .no-results a:hover {
    background: #003DB0;
    transform: translateY(-2px);
  }

  .no-results .help-text {
    font-size: 13px;
    margin-top: 22px;
    margin-bottom: 0;
  }

  @media (max-width: 480px) {
    .no-results {
      padding: 32px 18px;
      margin: 20px auto;
    }

    .no-results h2 {
      font-size: 22px;
    }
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

          <div class="search-illustration">
            <svg viewBox="0 0 48 48"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="2.5"
                 stroke-linecap="round">

              <circle cx="21" cy="21" r="13"/>
              <path d="M31 31 L42 42"/>
              <path d="M16 17 L26 17"/>
              <path d="M21 12 L21 22"/>

            </svg>
          </div>

          <h2>Nothing turned up!</h2>

          <p>
            We searched high and low, but couldn't
            find a match for your search.
          </p>

          <p>
            Try another keyword or explore our collection.
          </p>

          <a href="index.html">
            Explore SamiaSells →
          </a>

          <p class="help-text">
            Can't find something? Let us know. ♥
          </p>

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
    results.textContent =
      "Unable to load products. Please try again.";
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
