interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  image: string;
  price: number;
}

interface CartData {
  userId: number;
  products: { id: number }[];
}

interface AxiosResponse<T> {
  data: T;
}

interface AxiosLike {
  get<T>(url: string): Promise<AxiosResponse<T>>;
  post<T>(url: string, data: CartData): Promise<AxiosResponse<T>>;
}

declare const axios: AxiosLike;

const PRODUCT_API_URL = "https://fakestoreapi.com/products";
const CART_API_URL = "https://fakestoreapi.com/carts";
const productList = document.querySelector<HTMLElement>("#product-list");

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function handleAddToCart(product: Product): Promise<void> {
  const existingCart = localStorage.getItem("cart");
  const cart: Product[] = existingCart ? JSON.parse(existingCart) : [];
  
  const existingProduct = cart.find(item => item.id === product.id);
  
  if (existingProduct) {
    alert("Product already in cart: " + product.title);
  } else {
    cart.push(product);
    localStorage.setItem("cart", JSON.stringify(cart));
    
    try {
      const cartData = {
        userId: 1,
        products: cart.map(p => ({ id: p.id }))
      };
      await axios.post(CART_API_URL, cartData);
      alert("Added to cart: " + product.title);
    } catch (error) {
      console.error("Error saving cart:", error);
      alert("Error adding to cart: " + product.title);
    }
  }
}

function renderProducts(products: Product[]): void {
  if (!productList) return;

  productList.innerHTML = products
    .map(
      (product: Product) => `
        <article class="fade-up overflow-hidden rounded-3xl border border-amber-100 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-xl">
          <img
            src="${escapeHtml(product.image)}"
            alt="${escapeHtml(product.title)}"
            class="h-56 w-full object-cover transition duration-500 hover:scale-105"
          />
          <div class="space-y-3 p-5">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-brand-clay">${escapeHtml(product.category)}</p>
            <h2 class="line-clamp-1 text-xl font-semibold">${escapeHtml(product.title)}</h2>
            <p class="line-clamp-2 text-sm leading-relaxed text-slate-600">${escapeHtml(product.description)}</p>
            <div class="flex items-center justify-between pt-1">
              <span class="text-2xl font-extrabold tracking-tight">$${product.price.toFixed(2)}</span>
              <button
                type="button"
                class="rounded-full bg-brand-ink px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-700"
                data-product='${encodeURIComponent(JSON.stringify(product))}'
              >
                Add to Cart
              </button>
            </div>
          </div>
        </article>
      `,
    )
    .join("");

  const addToCartButtons = productList.querySelectorAll<HTMLButtonElement>(
    'button[data-product]'
  );
  addToCartButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      const productData = button.getAttribute("data-product");
      if (productData) {
        try {
          const product = JSON.parse(decodeURIComponent(productData));
          void handleAddToCart(product);
        } catch (err) {
          console.error('Failed to parse product data:', err, productData);
        }
      }
    });
  });
}

function renderError(message: string): void {
  if (!productList) return;

  productList.innerHTML = `
    <div class="col-span-full rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
      ${escapeHtml(message)}
    </div>
  `;
}

async function fetchProducts(): Promise<void> {
  if (!productList) return;

  productList.innerHTML = `
    <div class="col-span-full rounded-2xl border border-amber-100 bg-white p-5 text-sm text-slate-600">
      Loading products...
    </div>
  `;

  try {
    const response = await axios.get<Product[]>(PRODUCT_API_URL);
    renderProducts(response.data);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch products.";
    renderError(message);
  }
}

fetchProducts();
