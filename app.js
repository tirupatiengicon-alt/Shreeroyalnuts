// Shree Royal Nuts and Agro - Main E-Commerce Application Controller

const App = {
  currentView: "home",
  selectedProduct: null,
  selectedWeightOffset: 0,
  selectedWeightLabel: "",
  activePromo: null,
  shippingCost: 50,
  taxRate: 0.05, // 5% GST

  init() {
    this.bindEvents();
    this.route();
    this.updateCartBadges();
    this.renderHome();
    
    // Initialize Admin Dashboard too
    if (window.AdminDashboard) {
      window.AdminDashboard.init();
    }
  },

  bindEvents() {
    // Hash Routing
    window.addEventListener("hashchange", () => this.route());

    // Mobile Hamburger Menu
    const hamburger = document.getElementById("hamburger");
    const navLinks = document.getElementById("nav-links");
    if (hamburger && navLinks) {
      hamburger.addEventListener("click", () => {
        navLinks.classList.toggle("active");
      });
      // Close menu on click of link
      navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
          navLinks.classList.remove("active");
        });
      });
    }

    // Modal Close Triggers
    const modals = document.querySelectorAll(".modal-overlay");
    modals.forEach(modal => {
      modal.addEventListener("click", (e) => {
        if (e.target === modal || e.target.classList.contains("modal-close-btn") || e.target.closest(".modal-close-btn")) {
          modal.classList.remove("active");
        }
      });
    });

    // Cart Sidebar Toggle
    const cartBtn = document.getElementById("header-cart-btn");
    const closeCartBtn = document.getElementById("close-cart-btn");
    const cartOverlay = document.getElementById("cart-overlay");
    const cartSidebar = document.getElementById("cart-sidebar");

    if (cartBtn && cartOverlay && cartSidebar) {
      cartBtn.addEventListener("click", (e) => {
        e.preventDefault();
        this.openCart();
      });
    }
    if (closeCartBtn && cartOverlay) {
      closeCartBtn.addEventListener("click", () => this.closeCart());
      cartOverlay.addEventListener("click", (e) => {
        if (e.target === cartOverlay) this.closeCart();
      });
    }

    // Product search keypress/clicks
    const searchInput = document.getElementById("search-input");
    const searchBtn = document.getElementById("search-btn");
    if (searchInput && searchBtn) {
      searchInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
          this.triggerSearch(searchInput.value);
        }
      });
      searchBtn.addEventListener("click", () => {
        this.triggerSearch(searchInput.value);
      });
    }

    // Admin Forms Submit
    const productForm = document.getElementById("product-crud-form");
    if (productForm) {
      productForm.addEventListener("submit", (e) => {
        if (window.AdminDashboard) {
          window.AdminDashboard.saveProduct(e);
        }
      });
    }
  },

  route() {
    const hash = window.location.hash || "#home";
    this.currentView = hash.split("?")[0].replace("#", "");

    // Track active navigation links
    document.querySelectorAll(".nav-links a").forEach(a => {
      if (a.getAttribute("href") === hash) {
        a.classList.add("active");
      } else {
        a.classList.remove("active");
      }
    });

    // Hide all view pages
    const pages = document.querySelectorAll(".page-view");
    pages.forEach(p => p.style.display = "none");

    // Scroll to top on view changes
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Show current page view container
    const targetPage = document.getElementById(`${this.currentView}-view`);
    if (targetPage) {
      targetPage.style.display = "block";
      targetPage.classList.add("animate-fade-in");
    } else {
      // Fallback
      document.getElementById("home-view").style.display = "block";
    }

    // View specific actions
    if (this.currentView === "home") {
      this.renderHome();
    } else if (this.currentView === "shop") {
      this.renderShopCatalog();
    } else if (this.currentView === "wishlist") {
      this.renderWishlist();
    } else if (this.currentView === "checkout") {
      this.renderCheckout();
    } else if (this.currentView === "admin") {
      this.checkAdminAccess();
    }
  },

  // Admin routing protection
  checkAdminAccess() {
    const user = ShreeStore.get("user");
    if (!user || user.email !== "admin@shreeroyal.com") {
      // Prompt simulated Google Login modal and pre-fill admin option
      this.openLoginModal(true);
      window.location.hash = "#home";
      alert("Admin access requires signing in as administrator.");
    } else {
      this.renderAdmin();
    }
  },

  renderAdmin() {
    if (window.AdminDashboard) {
      // Default to overview tab
      this.switchAdminTab("overview");
    }
  },

  switchAdminTab(tabId) {
    document.querySelectorAll(".admin-menu-item").forEach(item => {
      if (item.dataset.tab === tabId) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });

    const sections = document.querySelectorAll(".admin-tab-section");
    sections.forEach(sec => sec.style.display = "none");

    const activeSec = document.getElementById(`admin-sec-${tabId}`);
    if (activeSec) {
      activeSec.style.display = "block";
    }

    if (tabId === "overview") {
      window.AdminDashboard.renderOverview();
    } else if (tabId === "orders") {
      window.AdminDashboard.renderOrdersTab();
    } else if (tabId === "inventory") {
      window.AdminDashboard.renderInventoryTab();
    }
  },

  // Search logic
  triggerSearch(query) {
    if (!query) return;
    window.location.hash = "#shop";
    setTimeout(() => {
      const searchBox = document.getElementById("search-input");
      if (searchBox) searchBox.value = query;
      
      this.renderShopCatalog(query);
    }, 100);
  },

  // Rendering catalogs
  renderHome() {
    this.renderFeaturedProducts();
  },

  renderFeaturedProducts() {
    const products = ShreeStore.get("products") || [];
    const featuredGrid = document.getElementById("featured-products-grid");
    if (!featuredGrid) return;

    const featured = products.filter(p => p.featured).slice(0, 4);
    
    featuredGrid.innerHTML = featured.map(p => this.createProductCardHtml(p)).join('');
  },

  renderShopCatalog(searchQuery = "", categoryFilter = "all", sortBy = "featured") {
    const products = ShreeStore.get("products") || [];
    const catalogGrid = document.getElementById("shop-catalog-grid");
    if (!catalogGrid) return;

    // Filters setup
    let filtered = [...products];

    // 1. Search Query filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }

    // 2. Sidebar Category filter
    const activeSidebarCategory = document.querySelector(".filter-item.active");
    let category = categoryFilter;
    if (activeSidebarCategory && categoryFilter === "all") {
      category = activeSidebarCategory.dataset.category;
    }

    if (category && category !== "all") {
      filtered = filtered.filter(p => p.category === category);
    }

    // 3. Price Filter slider
    const priceSlider = document.getElementById("price-filter");
    if (priceSlider) {
      const maxPrice = parseFloat(priceSlider.value);
      document.getElementById("price-limit-val").innerText = `₹${maxPrice}`;
      filtered = filtered.filter(p => p.price <= maxPrice);
    }

    // 4. Sort Dropdown sorting
    const sorter = document.getElementById("sort-select");
    const currentSort = sorter ? sorter.value : sortBy;
    if (currentSort === "price-low") {
      filtered.sort((a, b) => a.price - b.price);
    } else if (currentSort === "price-high") {
      filtered.sort((a, b) => b.price - a.price);
    } else if (currentSort === "rating") {
      filtered.sort((a, b) => b.rating - a.rating);
    } else {
      // default / featured
      filtered.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    // Update Result Counters
    const resultsCount = document.getElementById("results-count-text");
    if (resultsCount) {
      resultsCount.innerText = `Showing ${filtered.length} of ${products.length} luxury products`;
    }

    // Set side stats counts
    document.querySelectorAll(".filter-item").forEach(item => {
      const cat = item.dataset.category;
      const countLabel = item.querySelector(".count");
      if (countLabel) {
        if (cat === "all") {
          countLabel.innerText = products.length;
        } else {
          countLabel.innerText = products.filter(p => p.category === cat).size || products.filter(p => p.category === cat).length;
        }
      }
    });

    if (filtered.length === 0) {
      catalogGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 60px 0; color: var(--color-text-light);">
        <i class="fas fa-search" style="font-size: 40px; margin-bottom: 15px; color: var(--color-border-gold);"></i>
        <h3>No luxury items match your criteria.</h3>
        <p>Try adjusting your search or price filter slider.</p>
      </div>`;
      return;
    }

    catalogGrid.innerHTML = filtered.map(p => this.createProductCardHtml(p)).join('');
  },

  createProductCardHtml(p) {
    const wishlist = ShreeStore.get("wishlist") || [];
    const isLiked = wishlist.includes(p.id);
    const badgeHtml = p.badge ? `<span class="product-badge">${p.badge}</span>` : '';
    
    return `
      <div class="product-card animate-fade-in">
        ${badgeHtml}
        <button class="wishlist-btn-card ${isLiked ? 'active' : ''}" onclick="App.toggleWishlist('${p.id}', event)" title="Add to Wishlist">
          <i class="${isLiked ? 'fas' : 'far'} fa-heart"></i>
        </button>
        <div class="product-img-wrap" onclick="App.openProductDetails('${p.id}')">
          <img src="${p.image}" alt="${p.name}">
        </div>
        <div class="product-card-body">
          <span class="product-card-category">${p.categoryName || p.category}</span>
          <h3 class="product-card-title" onclick="App.openProductDetails('${p.id}')">${p.name}</h3>
          <div class="product-card-rating">
            ${this.renderStarsHtml(p.rating)}
            <span>(${p.reviewsCount || 0})</span>
          </div>
          <div class="product-price-row">
            <div class="product-price">
              <span class="price-label">Starting at</span>
              <span class="price-val">₹${p.price}</span>
            </div>
            <button class="add-cart-btn-card" onclick="App.quickAddToCart('${p.id}', event)" title="Quick Add">
              <i class="fas fa-shopping-cart"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  },

  renderStarsHtml(rating) {
    let html = '';
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        html += '<i class="fas fa-star"></i>';
      } else if (i === fullStars + 1 && halfStar) {
        html += '<i class="fas fa-star-half-alt"></i>';
      } else {
        html += '<i class="far fa-star"></i>';
      }
    }
    return html;
  },

  // Modal Product Details
  openProductDetails(productId) {
    const products = ShreeStore.get("products") || [];
    const p = products.find(prod => prod.id === productId);
    if (!p) return;

    this.selectedProduct = p;
    this.selectedWeightOffset = p.weightOptions[0].priceOffset;
    this.selectedWeightLabel = p.weightOptions[0].label;

    const modal = document.getElementById("product-detail-modal");
    if (!modal) return;

    // Fill Details
    document.getElementById("detail-image").src = p.image;
    document.getElementById("detail-category").innerText = p.categoryName || p.category;
    document.getElementById("detail-title").innerText = p.name;
    document.getElementById("detail-rating-box").innerHTML = this.renderStarsHtml(p.rating);
    document.getElementById("detail-review-count").innerText = `(${p.reviewsCount || 0} customer reviews)`;
    document.getElementById("detail-description").innerText = p.description;
    
    this.updateDetailPrice();

    // Weight Selector Options
    const weightSelector = document.getElementById("detail-weight-selector");
    weightSelector.innerHTML = p.weightOptions.map((opt, index) => {
      return `<div class="option-pill ${index === 0 ? 'active' : ''}" onclick="App.selectWeightOption(${opt.priceOffset}, '${opt.label}', this)">${opt.label}</div>`;
    }).join('');

    // Reset qty
    document.getElementById("detail-qty").value = 1;

    // Update Wishlist active state
    const wishlist = ShreeStore.get("wishlist") || [];
    const wishBtn = document.getElementById("detail-wish-btn");
    if (wishBtn) {
      if (wishlist.includes(p.id)) {
        wishBtn.classList.add("active");
        wishBtn.innerHTML = '<i class="fas fa-heart"></i>';
      } else {
        wishBtn.classList.remove("active");
        wishBtn.innerHTML = '<i class="far fa-heart"></i>';
      }
    }

    // Render Product Reviews List
    this.renderProductReviewsList(p.id);

    // Show modal
    modal.classList.add("active");
  },

  selectWeightOption(offset, label, element) {
    this.selectedWeightOffset = offset;
    this.selectedWeightLabel = label;
    
    // Toggle active class on pills
    element.parentNode.querySelectorAll(".option-pill").forEach(el => el.classList.remove("active"));
    element.classList.add("active");

    this.updateDetailPrice();
  },

  updateDetailPrice() {
    if (!this.selectedProduct) return;
    const finalPrice = this.selectedProduct.price + this.selectedWeightOffset;
    document.getElementById("detail-price-val").innerText = `₹${finalPrice}`;
  },

  changeDetailQty(amount) {
    const qtyInput = document.getElementById("detail-qty");
    let val = parseInt(qtyInput.value) + amount;
    if (val < 1) val = 1;
    qtyInput.value = val;
  },

  addSelectedToCart() {
    if (!this.selectedProduct) return;
    const qty = parseInt(document.getElementById("detail-qty").value);
    this.addToCart(this.selectedProduct.id, this.selectedWeightLabel, this.selectedWeightOffset, qty);
    
    // Close modal
    document.getElementById("product-detail-modal").classList.remove("active");
    this.openCart();
  },

  toggleDetailWishlist() {
    if (!this.selectedProduct) return;
    this.toggleWishlist(this.selectedProduct.id);
    // Sync UI on detail page button
    const wishlist = ShreeStore.get("wishlist") || [];
    const wishBtn = document.getElementById("detail-wish-btn");
    if (wishBtn) {
      if (wishlist.includes(this.selectedProduct.id)) {
        wishBtn.classList.add("active");
        wishBtn.innerHTML = '<i class="fas fa-heart"></i>';
      } else {
        wishBtn.classList.remove("active");
        wishBtn.innerHTML = '<i class="far fa-heart"></i>';
      }
    }
  },

  // Cart Management
  openCart() {
    this.renderCartItems();
    document.getElementById("cart-overlay").classList.add("active");
    document.getElementById("cart-sidebar").classList.add("active");
  },

  closeCart() {
    document.getElementById("cart-overlay").classList.remove("active");
    document.getElementById("cart-sidebar").classList.remove("active");
  },

  quickAddToCart(productId, event) {
    if (event) event.stopPropagation(); // stop triggering product details modal
    const products = ShreeStore.get("products") || [];
    const p = products.find(prod => prod.id === productId);
    if (!p) return;

    // Use default weight option (first one)
    const defaultOpt = p.weightOptions[0];
    this.addToCart(p.id, defaultOpt.label, defaultOpt.priceOffset, 1);
    this.openCart();
  },

  addToCart(productId, weightLabel, priceOffset, qty) {
    const cart = ShreeStore.get("cart") || [];
    const products = ShreeStore.get("products") || [];
    const p = products.find(prod => prod.id === productId);
    if (!p) return;

    // Check if item with exact same product ID AND weight option exists
    const cartIdx = cart.findIndex(item => item.productId === productId && item.weight === weightLabel);
    
    if (cartIdx !== -1) {
      cart[cartIdx].quantity += qty;
    } else {
      cart.push({
        productId,
        name: p.name,
        image: p.image,
        weight: weightLabel,
        price: p.price + priceOffset,
        quantity: qty
      });
    }

    ShreeStore.set("cart", cart);
    this.updateCartBadges();
  },

  changeCartItemQty(productId, weightLabel, amount) {
    const cart = ShreeStore.get("cart") || [];
    const idx = cart.findIndex(item => item.productId === productId && item.weight === weightLabel);
    if (idx !== -1) {
      cart[idx].quantity += amount;
      if (cart[idx].quantity < 1) {
        cart.splice(idx, 1);
      }
      ShreeStore.set("cart", cart);
      this.updateCartBadges();
      this.renderCartItems();
    }
  },

  removeCartItem(productId, weightLabel) {
    let cart = ShreeStore.get("cart") || [];
    cart = cart.filter(item => !(item.productId === productId && item.weight === weightLabel));
    ShreeStore.set("cart", cart);
    this.updateCartBadges();
    this.renderCartItems();
  },

  updateCartBadges() {
    const cart = ShreeStore.get("cart") || [];
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    
    const countBadges = document.querySelectorAll(".cart-count-badge");
    countBadges.forEach(b => {
      b.innerText = count;
      b.style.display = count > 0 ? "flex" : "none";
    });
  },

  renderCartItems() {
    const cart = ShreeStore.get("cart") || [];
    const cartList = document.getElementById("cart-items-list");
    if (!cartList) return;

    if (cart.length === 0) {
      cartList.innerHTML = `
        <div class="cart-empty-message">
          <i class="fas fa-shopping-basket"></i>
          <h4>Your Royal Cart is Empty</h4>
          <p>Treat yourself to premium nutrition and gourmet makhanas today.</p>
          <a href="#shop" class="btn-primary" onclick="App.closeCart()">Shop Collection</a>
        </div>
      `;
      document.getElementById("cart-summary-pricing").style.display = "none";
      return;
    }

    document.getElementById("cart-summary-pricing").style.display = "flex";

    cartList.innerHTML = cart.map(item => {
      return `
        <div class="cart-item">
          <div class="cart-item-img">
            <img src="${item.image}" alt="${item.name}">
          </div>
          <div class="cart-item-details">
            <h4 class="cart-item-name">${item.name}</h4>
            <span class="cart-item-meta">${item.weight}</span>
            <div class="cart-item-controls">
              <div class="qty-control">
                <button class="qty-btn" onclick="App.changeCartItemQty('${item.productId}', '${item.weight}', -1)">-</button>
                <input class="qty-input" type="text" value="${item.quantity}" readonly>
                <button class="qty-btn" onclick="App.changeCartItemQty('${item.productId}', '${item.weight}', 1)">+</button>
              </div>
              <span class="cart-item-price">₹${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          </div>
          <span class="remove-cart-item" onclick="App.removeCartItem('${item.productId}', '${item.weight}')">
            <i class="fas fa-times"></i>
          </span>
        </div>
      `;
    }).join('');

    this.calculateCartTotals();
  },

  calculateCartTotals() {
    const cart = ShreeStore.get("cart") || [];
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    let discount = 0;
    if (this.activePromo) {
      discount = subtotal * this.activePromo.percent;
      
      // Render Promo Applied tag
      document.getElementById("cart-promo-applied").innerHTML = `
        <span>Coupon "${this.activePromo.code}" Applied (15% Off)</span>
        <i class="fas fa-times-circle" onclick="App.removeCoupon()"></i>
      `;
      document.getElementById("cart-promo-applied").style.display = "flex";
      document.getElementById("cart-promo-box").style.display = "none";
    } else {
      document.getElementById("cart-promo-applied").style.display = "none";
      document.getElementById("cart-promo-box").style.display = "flex";
    }

    const shipping = subtotal > 1500 ? 0 : this.shippingCost; // Free shipping over 1500
    const tax = (subtotal - discount) * this.taxRate;
    const finalTotal = subtotal - discount + shipping + tax;

    document.getElementById("cart-subtotal").innerText = `₹${subtotal.toFixed(2)}`;
    document.getElementById("cart-discount").innerText = discount > 0 ? `-₹${discount.toFixed(2)}` : `₹0.00`;
    document.getElementById("cart-discount-row").style.display = discount > 0 ? "flex" : "none";
    document.getElementById("cart-shipping").innerText = shipping === 0 ? "FREE" : `₹${shipping.toFixed(2)}`;
    document.getElementById("cart-tax").innerText = `₹${tax.toFixed(2)}`;
    document.getElementById("cart-total").innerText = `₹${finalTotal.toFixed(2)}`;
  },

  applyCoupon() {
    const code = document.getElementById("coupon-input").value.trim().toUpperCase();
    if (code === "ROYAL15" || code === "SHREE20") {
      this.activePromo = {
        code,
        percent: code === "ROYAL15" ? 0.15 : 0.20
      };
      this.calculateCartTotals();
      document.getElementById("coupon-input").value = "";
    } else {
      alert("Invalid coupon code. Try 'ROYAL15' (15% off).");
    }
  },

  removeCoupon() {
    this.activePromo = null;
    this.calculateCartTotals();
  },

  // Wishlist Logic
  toggleWishlist(productId, event) {
    if (event) event.stopPropagation(); // stop card navigation
    const wishlist = ShreeStore.get("wishlist") || [];
    const idx = wishlist.indexOf(productId);
    
    if (idx !== -1) {
      wishlist.splice(idx, 1);
    } else {
      wishlist.push(productId);
    }

    ShreeStore.set("wishlist", wishlist);
    
    // Refresh header icons/wishlist page if active
    this.updateWishlistBadges();
    
    if (window.location.hash === "#shop") {
      this.renderShopCatalog();
    }
    if (window.location.hash === "#home") {
      this.renderFeaturedProducts();
    }
    if (this.currentView === "wishlist") {
      this.renderWishlist();
    }
  },

  updateWishlistBadges() {
    const wishlist = ShreeStore.get("wishlist") || [];
    const count = wishlist.length;
    
    const wishlistBadges = document.querySelectorAll(".wishlist-count-badge");
    wishlistBadges.forEach(b => {
      b.innerText = count;
      b.style.display = count > 0 ? "flex" : "none";
    });
  },

  renderWishlist() {
    const products = ShreeStore.get("products") || [];
    const wishlist = ShreeStore.get("wishlist") || [];
    const wishlistGrid = document.getElementById("wishlist-grid");
    if (!wishlistGrid) return;

    if (wishlist.length === 0) {
      wishlistGrid.innerHTML = `
        <div class="wishlist-empty animate-fade-in">
          <i class="far fa-heart"></i>
          <h3>Your Royal Wishlist is Empty</h3>
          <p>Add some handpicked premium dry fruits to your favorites.</p>
          <a href="#shop" class="btn-primary" style="margin-top: 15px;">Shop Catalog</a>
        </div>
      `;
      return;
    }

    const items = products.filter(p => wishlist.includes(p.id));
    wishlistGrid.innerHTML = items.map(p => this.createProductCardHtml(p)).join('');
  },

  // Checkout Page Rendering
  renderCheckout() {
    const cart = ShreeStore.get("cart") || [];
    const summaryList = document.getElementById("checkout-summary-items");
    if (!summaryList) return;

    if (cart.length === 0) {
      summaryList.innerHTML = `<div style="color: white; opacity:0.6;">Your cart is empty.</div>`;
      window.location.hash = "#shop";
      return;
    }

    summaryList.innerHTML = cart.map(item => {
      return `
        <div class="summary-item">
          <div>
            <span class="summary-item-name">${item.name}</span>
            <span class="summary-item-qty">x${item.quantity}</span>
            <div style="font-size: 11px; opacity:0.7;">${item.weight}</div>
          </div>
          <span class="summary-item-price">₹${(item.price * item.quantity).toFixed(2)}</span>
        </div>
      `;
    }).join('');

    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    let discount = 0;
    if (this.activePromo) {
      discount = subtotal * this.activePromo.percent;
    }

    const shipping = subtotal > 1500 ? 0 : this.shippingCost;
    const tax = (subtotal - discount) * this.taxRate;
    const finalTotal = subtotal - discount + shipping + tax;

    document.getElementById("checkout-subtotal").innerText = `₹${subtotal.toFixed(2)}`;
    document.getElementById("checkout-discount").innerText = discount > 0 ? `-₹${discount.toFixed(2)}` : `₹0.00`;
    document.getElementById("checkout-discount-row").style.display = discount > 0 ? "flex" : "none";
    document.getElementById("checkout-shipping").innerText = shipping === 0 ? "FREE" : `₹${shipping.toFixed(2)}`;
    document.getElementById("checkout-tax").innerText = `₹${tax.toFixed(2)}`;
    document.getElementById("checkout-total").innerText = `₹${finalTotal.toFixed(2)}`;

    // Populate user profile info in inputs if logged in
    const user = ShreeStore.get("user");
    if (user) {
      document.getElementById("checkout-name").value = user.name || "";
      document.getElementById("checkout-email").value = user.email || "";
    }
  },

  // Google Login Simulation logic
  openLoginModal(isAdminRequest = false) {
    const modal = document.getElementById("login-modal");
    if (!modal) return;

    const listContainer = document.getElementById("google-users-list");
    
    // Admin request will suggest admin email
    if (isAdminRequest) {
      listContainer.innerHTML = `
        <div class="google-user-option" onclick="App.submitGoogleLogin('Shree Royal Admin', 'admin@shreeroyal.com', 'SA')">
          <div class="google-avatar" style="background:#0b2f1d; color:#d4af37">SA</div>
          <div class="google-user-info">
            <span class="google-name">Shree Royal Admin</span>
            <span class="google-email">admin@shreeroyal.com</span>
          </div>
        </div>
        <div class="google-divider">Or enter custom credentials</div>
      `;
    } else {
      listContainer.innerHTML = `
        <div class="google-user-option" onclick="App.submitGoogleLogin('Devendra Singh', 'dev.singh@gmail.com', 'DS')">
          <div class="google-avatar">DS</div>
          <div class="google-user-info">
            <span class="google-name">Devendra Singh</span>
            <span class="google-email">dev.singh@gmail.com</span>
          </div>
        </div>
        <div class="google-user-option" onclick="App.submitGoogleLogin('Megha Kesarwani', 'megha.k@outlook.com', 'MK')">
          <div class="google-avatar" style="background:var(--color-gold);">MK</div>
          <div class="google-user-info">
            <span class="google-name">Megha Kesarwani</span>
            <span class="google-email">megha.k@outlook.com</span>
          </div>
        </div>
        <div class="google-divider">Or Sign In with another account</div>
      `;
    }

    modal.classList.add("active");
  },

  submitGoogleLogin(name, email, avatar = "") {
    const userObj = {
      name,
      email,
      avatar: avatar || name.split(' ').map(n=>n[0]).join('').toUpperCase()
    };
    
    ShreeStore.set("user", userObj);
    this.updateUserSessionUI();
    document.getElementById("login-modal").classList.remove("active");
    
    // Redirect if it's admin login and success
    if (email === "admin@shreeroyal.com") {
      window.location.hash = "#admin";
    }
  },

  customGoogleLogin() {
    const name = document.getElementById("google-custom-name").value.trim();
    const email = document.getElementById("google-custom-email").value.trim();

    if (!name || !email) {
      alert("Please fill in both name and email fields.");
      return;
    }

    this.submitGoogleLogin(name, email);
    // Clear inputs
    document.getElementById("google-custom-name").value = "";
    document.getElementById("google-custom-email").value = "";
  },

  logoutUser() {
    ShreeStore.set("user", null);
    this.updateUserSessionUI();
    // Redirect to home if inside admin dashboard
    if (window.location.hash === "#admin") {
      window.location.hash = "#home";
    }
    alert("Logged out successfully.");
  },

  updateUserSessionUI() {
    const user = ShreeStore.get("user");
    const container = document.getElementById("header-user-status");
    if (!container) return;

    if (user) {
      container.innerHTML = `
        <div class="user-profile-badge" onclick="App.logoutUser()">
          <div class="user-avatar">${user.avatar}</div>
          <span class="user-name-text" title="Click to log out">${user.name}</span>
        </div>
      `;
    } else {
      container.innerHTML = `
        <button class="icon-btn" onclick="App.openLoginModal(false)" title="Sign In">
          <i class="far fa-user"></i>
        </button>
      `;
    }
  },

  // Checkout Placement + Razorpay payment Simulation
  triggerCheckoutPayment() {
    const cart = ShreeStore.get("cart") || [];
    if (cart.length === 0) return;

    // Validate shipping info
    const name = document.getElementById("checkout-name").value.trim();
    const phone = document.getElementById("checkout-phone").value.trim();
    const email = document.getElementById("checkout-email").value.trim();
    const address = document.getElementById("checkout-address").value.trim();
    const city = document.getElementById("checkout-city").value.trim();
    const zip = document.getElementById("checkout-zip").value.trim();

    if (!name || !phone || !email || !address || !city || !zip) {
      alert("Please fill out all billing and shipping details.");
      return;
    }

    // Set temporary order details in application state
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    let discount = 0;
    if (this.activePromo) {
      discount = subtotal * this.activePromo.percent;
    }
    const shipping = subtotal > 1500 ? 0 : this.shippingCost;
    const tax = (subtotal - discount) * this.taxRate;
    const finalTotal = subtotal - discount + shipping + tax;

    this.tempOrder = {
      id: "SR-" + Math.floor(10000 + Math.random() * 90000),
      customer: { name, email, phone, address: `${address}, ${city} - ${zip}` },
      items: cart.map(item => ({
        productId: item.productId,
        name: item.name,
        weight: item.weight,
        quantity: item.quantity,
        price: item.price
      })),
      couponCode: this.activePromo ? this.activePromo.code : "",
      discount,
      subtotal,
      tax,
      shipping,
      total: finalTotal,
      status: "Pending",
      paymentMethod: "UPI (Razorpay)",
      date: new Date().toISOString()
    };

    this.openRazorpayModal();
  },

  openRazorpayModal() {
    const modal = document.getElementById("razorpay-modal");
    if (!modal) return;

    document.getElementById("rzp-order-id").innerText = this.tempOrder.id;
    document.getElementById("rzp-total-amt").innerText = this.tempOrder.total.toFixed(2);

    // Reset view inside Razorpay
    document.getElementById("rzp-options-container").style.display = "flex";
    document.getElementById("rzp-loading-container").style.display = "none";

    modal.classList.add("active");
  },

  simulateRazorpayPayment(methodLabel) {
    this.tempOrder.paymentMethod = `${methodLabel} (Razorpay)`;
    
    // Hide payment options, show loading view
    document.getElementById("rzp-options-container").style.display = "none";
    const loadingView = document.getElementById("rzp-loading-container");
    loadingView.style.display = "flex";
    
    loadingView.innerHTML = `
      <div class="rzp-loading-view">
        <div class="rzp-spinner"></div>
        <h4 style="color:white;">Processing Payment...</h4>
        <p style="font-size:12px; color:#8696a0;">Connecting to secure banking servers. Please do not close or reload this window.</p>
      </div>
    `;

    // Success simulation timeout
    setTimeout(() => {
      loadingView.innerHTML = `
        <div class="rzp-loading-view">
          <div class="success-icon-wrap" style="background:#0e2d1d; border-color:#34a853; color:#34a853; width:64px; height:64px; font-size:28px;">
            <i class="fas fa-check"></i>
          </div>
          <h4 style="color:white;">Payment Successful</h4>
          <p style="font-size:12px; color:#34a853; font-weight:600;">Transaction ID: pay_${Math.random().toString(36).substr(2, 9)}</p>
        </div>
      `;

      setTimeout(() => {
        // Complete the order
        this.finalizeOrder();
      }, 1500);

    }, 2000);
  },

  finalizeOrder() {
    // Close Razorpay Modal
    document.getElementById("razorpay-modal").classList.remove("active");

    const orders = ShreeStore.get("orders") || [];
    orders.unshift(this.tempOrder); // Insert newest at start
    ShreeStore.set("orders", orders);

    // Clear cart and promo
    ShreeStore.set("cart", []);
    this.activePromo = null;
    this.updateCartBadges();

    // Render success screen
    this.renderSuccessScreen(this.tempOrder);

    // Set hash to route correctly
    window.location.hash = "#order-success";
  },

  renderSuccessScreen(order) {
    const successView = document.getElementById("order-success-view");
    if (!successView) return;

    successView.innerHTML = `
      <div class="success-screen animate-fade-in">
        <div class="success-icon-wrap">
          <i class="fas fa-check"></i>
        </div>
        <h1>Order Placed Successfully!</h1>
        <p>Thank you for choosing Shree Royal. We are preparing your order of handpicked gourmet luxury nuts.</p>
        
        <div class="order-receipt-box">
          <div class="receipt-row">
            <span>Order Reference:</span>
            <strong>${order.id}</strong>
          </div>
          <div class="receipt-row">
            <span>Placed On:</span>
            <span>${new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </div>
          <div class="receipt-row">
            <span>Payment Method:</span>
            <span>${order.paymentMethod}</span>
          </div>
          <div class="receipt-row">
            <span>Delivery To:</span>
            <span style="max-width: 250px; text-align: right; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;" title="${order.customer.address}">${order.customer.address}</span>
          </div>
          <div class="receipt-row total">
            <span>Grand Total:</span>
            <strong>₹${order.total.toFixed(2)}</strong>
          </div>
        </div>

        <a href="#shop" class="btn-primary">Continue Shopping</a>
      </div>
    `;
  },

  // Review System Methods on detail popup
  renderProductReviewsList(productId) {
    const reviews = ShreeStore.get("reviews") || [];
    const listContainer = document.getElementById("reviews-list");
    if (!listContainer) return;

    const prodReviews = reviews.filter(r => r.productId === productId);
    
    // Calc dynamic rating for this product
    let totalScore = 0;
    prodReviews.forEach(r => totalScore += r.rating);
    const avgScore = prodReviews.length > 0 ? (totalScore / prodReviews.length).toFixed(1) : "5.0";

    document.getElementById("avg-rating-value").innerText = avgScore;
    document.getElementById("reviews-rating-stars").innerHTML = this.renderStarsHtml(parseFloat(avgScore));
    document.getElementById("reviews-count-subtitle").innerText = `Based on ${prodReviews.length} verified ratings`;

    // Render list
    if (prodReviews.length === 0) {
      listContainer.innerHTML = `<div style="text-align: center; color: var(--color-text-light); padding: 15px 0;">No reviews yet. Be the first to share your experience!</div>`;
      return;
    }

    listContainer.innerHTML = prodReviews.map(r => {
      const initials = r.name.split(' ').map(n=>n[0]).join('').toUpperCase();
      const rDate = new Date(r.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      return `
        <div class="review-item animate-fade-in">
          <div class="review-user-row">
            <div class="review-user">
              <div class="review-avatar">${r.avatar || initials}</div>
              <div>
                <span class="review-name">${r.name}</span>
                <div class="review-stars">${this.renderStarsHtml(r.rating)}</div>
              </div>
            </div>
            <span class="review-date">${rDate}</span>
          </div>
          <p class="review-comment">"${r.comment}"</p>
        </div>
      `;
    }).join('');
  },

  setReviewRatingSelect(rating) {
    this.tempReviewRating = rating;
    const stars = document.querySelectorAll(".star-rating-select i");
    stars.forEach((star, index) => {
      if (index < rating) {
        star.classList.add("active");
        star.classList.replace("far", "fas");
      } else {
        star.classList.remove("active");
        star.classList.replace("fas", "far");
      }
    });
  },

  submitProductReview() {
    if (!this.selectedProduct) return;
    
    const name = document.getElementById("rev-name").value.trim();
    const comment = document.getElementById("rev-comment").value.trim();
    const rating = this.tempReviewRating || 5;

    if (!name || !comment) {
      alert("Please enter both your name and feedback comments.");
      return;
    }

    const reviews = ShreeStore.get("reviews") || [];
    const newRev = {
      id: "rev-" + Date.now(),
      productId: this.selectedProduct.id,
      name,
      rating,
      comment,
      date: new Date().toISOString().slice(0, 10),
      avatar: name.split(' ').map(n=>n[0]).join('').toUpperCase()
    };

    reviews.unshift(newRev);
    ShreeStore.set("reviews", reviews);

    // Update Product review count and overall rating cache
    const products = ShreeStore.get("products") || [];
    const pIndex = products.findIndex(p => p.id === this.selectedProduct.id);
    if (pIndex !== -1) {
      const prodReviews = reviews.filter(r => r.productId === this.selectedProduct.id);
      let totalRating = 0;
      prodReviews.forEach(r => totalRating += r.rating);
      products[pIndex].reviewsCount = prodReviews.length;
      products[pIndex].rating = parseFloat((totalRating / prodReviews.length).toFixed(1));
      ShreeStore.set("products", products);
      this.selectedProduct = products[pIndex];
    }

    // Clear inputs
    document.getElementById("rev-name").value = "";
    document.getElementById("rev-comment").value = "";
    this.setReviewRatingSelect(5); // default

    // Re-render
    this.renderProductReviewsList(this.selectedProduct.id);
    
    // Refresh lists on catalogs
    if (window.location.hash === "#shop") {
      this.renderShopCatalog();
    }
    if (window.location.hash === "#home") {
      this.renderFeaturedProducts();
    }

    alert("Thank you for your premium review!");
  }
};

window.ShreeApp = App;

// Bootstrap on window load
window.addEventListener("DOMContentLoaded", () => {
  App.init();
  App.updateUserSessionUI();
  App.updateWishlistBadges();
});
