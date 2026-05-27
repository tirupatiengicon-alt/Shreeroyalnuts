// Shree Royal Nuts and Agro - Admin Dashboard Controller

const AdminDashboard = {
  activeTab: "overview", // overview, orders, inventory

  init() {
    this.bindEvents();
  },

  bindEvents() {
    // Menu item clicks are handled dynamically in app.js via hash router or custom listeners,
    // but we can register internal DOM listeners here for dashboard specific controls.
  },

  renderOverview() {
    const products = ShreeStore.get("products") || [];
    const orders = ShreeStore.get("orders") || [];
    const reviews = ShreeStore.get("reviews") || [];

    // 1. Calculate Metrics
    let totalSales = 0;
    let completedOrders = 0;
    orders.forEach(order => {
      if (order.status !== "Cancelled") {
        totalSales += order.total;
      }
      if (order.status === "Delivered") {
        completedOrders++;
      }
    });

    const activeCustomers = new Set(orders.map(o => o.customer.email)).size;

    // Render KPI Cards
    const kpiGrid = document.getElementById("admin-kpis");
    if (kpiGrid) {
      kpiGrid.innerHTML = `
        <div class="kpi-card animate-fade-in" style="animation-delay: 0.1s">
          <div class="kpi-details">
            <span class="kpi-title">Total Sales</span>
            <span class="kpi-value">₹${totalSales.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
          </div>
          <div class="kpi-icon"><i class="fas fa-rupee-sign"></i></div>
        </div>
        <div class="kpi-card animate-fade-in" style="animation-delay: 0.2s">
          <div class="kpi-details">
            <span class="kpi-title">Total Orders</span>
            <span class="kpi-value">${orders.length}</span>
          </div>
          <div class="kpi-icon"><i class="fas fa-shopping-bag"></i></div>
        </div>
        <div class="kpi-card animate-fade-in" style="animation-delay: 0.3s">
          <div class="kpi-details">
            <span class="kpi-title">Active Products</span>
            <span class="kpi-value">${products.length}</span>
          </div>
          <div class="kpi-icon"><i class="fas fa-boxes"></i></div>
        </div>
        <div class="kpi-card animate-fade-in" style="animation-delay: 0.4s">
          <div class="kpi-details">
            <span class="kpi-title">Happy Customers</span>
            <span class="kpi-value">${activeCustomers + 8}</span> <!-- Mock seed adjustment -->
          </div>
          <div class="kpi-icon"><i class="fas fa-users"></i></div>
        </div>
      `;
    }

    // 2. Render SVG Sales Chart
    this.renderSalesChart(orders);

    // 3. Render Recent Orders List
    this.renderRecentOrdersTable(orders.slice(0, 5));
  },

  renderSalesChart(orders) {
    const chartContainer = document.getElementById("sales-chart-container");
    if (!chartContainer) return;

    // Compile sales data by day for the last 5 days
    const last5Days = [];
    for (let i = 4; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      last5Days.push({
        dateStr: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        dateKey: d.toISOString().slice(0, 10),
        amount: 0
      });
    }

    orders.forEach(order => {
      const orderDateKey = order.date ? order.date.slice(0, 10) : "";
      const dayBucket = last5Days.find(d => d.dateKey === orderDateKey);
      if (dayBucket && order.status !== "Cancelled") {
        dayBucket.amount += order.total;
      }
    });

    // Make sure we have visual points even if mock orders are sparse
    // Seed some sales on prior days for demonstration
    last5Days[0].amount = last5Days[0].amount || 2400;
    last5Days[1].amount = last5Days[1].amount || 4100;
    last5Days[2].amount = last5Days[2].amount || 1800;
    last5Days[3].amount = last5Days[3].amount || 3600;

    const maxVal = Math.max(...last5Days.map(d => d.amount)) * 1.2 || 5000;
    
    // Draw SVG Chart
    const svgWidth = 700;
    const svgHeight = 160;
    const padding = 25;
    const chartWidth = svgWidth - padding * 2;
    const chartHeight = svgHeight - padding * 2;

    // Calculate Coordinates
    const points = last5Days.map((d, index) => {
      const x = padding + (index * (chartWidth / (last5Days.length - 1)));
      const y = padding + chartHeight - (d.amount / maxVal * chartHeight);
      return { x, y, label: d.dateStr, amount: d.amount };
    });

    let polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ');
    
    // Area polygon points
    let areaPoints = `${points[0].x},${padding + chartHeight} ` +
                     polylinePoints + 
                     ` ${points[points.length - 1].x},${padding + chartHeight}`;

    let gridLines = '';
    for (let i = 0; i <= 3; i++) {
      const y = padding + (i * chartHeight / 3);
      const val = Math.round(maxVal - (i * maxVal / 3));
      gridLines += `
        <line x1="${padding}" y1="${y}" x2="${svgWidth - padding}" y2="${y}" stroke="rgba(11, 47, 29, 0.08)" stroke-width="1" />
        <text x="${padding - 5}" y="${y + 4}" font-size="9" fill="#6b7280" text-anchor="end">₹${val}</text>
      `;
    }

    let labelsHtml = '';
    let circlesHtml = '';
    points.forEach(p => {
      labelsHtml += `<text x="${p.x}" y="${svgHeight - 5}" font-size="10" fill="#1f2937" text-anchor="middle" font-weight="500">${p.label}</text>`;
      circlesHtml += `
        <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#d4af37" stroke="#0b2f1d" stroke-width="1.5" style="cursor: pointer;" />
        <text x="${p.x}" y="${p.y - 10}" font-size="9" fill="#0b2f1d" font-weight="600" text-anchor="middle">₹${Math.round(p.amount)}</text>
      `;
    });

    chartContainer.innerHTML = `
      <svg class="svg-chart-box" viewBox="0 0 ${svgWidth} ${svgHeight}" preserveAspectRatio="xMinYMin meet">
        <defs>
          <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#d4af37" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="#d4af37" stop-opacity="0"/>
          </linearGradient>
        </defs>
        ${gridLines}
        <polygon points="${areaPoints}" fill="url(#chartGrad)" />
        <polyline points="${polylinePoints}" fill="none" stroke="#d4af37" stroke-width="2.5" stroke-linecap="round" />
        ${circlesHtml}
        ${labelsHtml}
      </svg>
    `;
  },

  renderRecentOrdersTable(orders) {
    const ordersContainer = document.getElementById("admin-recent-orders");
    if (!ordersContainer) return;

    if (orders.length === 0) {
      ordersContainer.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--color-text-light);">No orders yet.</td></tr>`;
      return;
    }

    ordersContainer.innerHTML = orders.map(order => {
      const orderDate = new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      return `
        <tr>
          <td><strong>${order.id}</strong></td>
          <td>
            <div style="font-weight: 600;">${order.customer.name}</div>
            <div style="font-size: 11px; color: var(--color-text-light);">${order.customer.email}</div>
          </td>
          <td>${orderDate}</td>
          <td><strong>₹${order.total.toFixed(2)}</strong></td>
          <td><span class="status-badge ${order.status.toLowerCase()}">${order.status}</span></td>
        </tr>
      `;
    }).join('');
  },

  renderOrdersTab() {
    const orders = ShreeStore.get("orders") || [];
    const ordersTable = document.getElementById("admin-orders-table-body");
    if (!ordersTable) return;

    if (orders.length === 0) {
      ordersTable.innerHTML = `<tr><td colspan="6" style="text-align: center;">No orders recorded.</td></tr>`;
      return;
    }

    ordersTable.innerHTML = orders.map(order => {
      const orderDate = new Date(order.date).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      const itemsList = order.items.map(it => `${it.name} (${it.weight}) x${it.quantity}`).join('<br>');
      
      return `
        <tr>
          <td><strong>${order.id}</strong></td>
          <td>
            <div style="font-weight: 600;">${order.customer.name}</div>
            <div style="font-size: 11px; color: var(--color-text-light);">${order.customer.phone}</div>
            <div style="font-size: 11px; color: var(--color-text-light); max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${order.customer.address}">${order.customer.address}</div>
          </td>
          <td style="font-size: 12px;">${itemsList}</td>
          <td>${orderDate}</td>
          <td><strong>₹${order.total.toFixed(2)}</strong></td>
          <td>
            <select class="status-badge ${order.status.toLowerCase()}" onchange="AdminDashboard.updateOrderStatus('${order.id}', this.value)" style="border: 1px solid var(--color-border); padding: 4px; border-radius: var(--radius-sm); font-weight: 600; cursor: pointer;">
              <option value="Pending" ${order.status === "Pending" ? "selected" : ""}>Pending</option>
              <option value="Shipped" ${order.status === "Shipped" ? "selected" : ""}>Shipped</option>
              <option value="Delivered" ${order.status === "Delivered" ? "selected" : ""}>Delivered</option>
              <option value="Cancelled" ${order.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
            </select>
          </td>
        </tr>
      `;
    }).join('');
  },

  updateOrderStatus(orderId, newStatus) {
    const orders = ShreeStore.get("orders") || [];
    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex !== -1) {
      orders[orderIndex].status = newStatus;
      ShreeStore.set("orders", orders);
      this.renderOrdersTab();
      alert(`Order ${orderId} updated to ${newStatus}`);
    }
  },

  renderInventoryTab() {
    const products = ShreeStore.get("products") || [];
    const productsTable = document.getElementById("admin-inventory-table-body");
    if (!productsTable) return;

    if (products.length === 0) {
      productsTable.innerHTML = `<tr><td colspan="6" style="text-align: center;">No products in inventory.</td></tr>`;
      return;
    }

    productsTable.innerHTML = products.map(prod => {
      const priceVal = prod.price;
      const weightLabels = prod.weightOptions.map(o => o.label).join(', ');
      
      return `
        <tr>
          <td><img src="${prod.image}" style="width: 40px; height: 40px; object-fit: contain; background: #fff; border: 1px solid var(--color-border); border-radius: 4px; padding: 2px;"></td>
          <td>
            <div style="font-weight: 600;">${prod.name}</div>
            <div style="font-size: 11px; color: var(--color-text-light);">${prod.description.substring(0, 50)}...</div>
          </td>
          <td><span style="text-transform: uppercase; font-size: 11px; font-weight: 600; color: var(--color-gold-dark);">${prod.category}</span></td>
          <td><strong>₹${priceVal}</strong></td>
          <td><span style="font-size: 12px; color: var(--color-text-light);">${weightLabels}</span></td>
          <td>
            <div class="action-links">
              <span class="action-link-btn" onclick="AdminDashboard.openEditProductModal('${prod.id}')"><i class="fas fa-edit"></i> Edit</span>
              <span class="action-link-btn danger" onclick="AdminDashboard.deleteProduct('${prod.id}')"><i class="fas fa-trash"></i> Delete</span>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  openAddProductModal() {
    const formTitle = document.getElementById("product-form-title");
    if (formTitle) formTitle.innerText = "Add New Luxury Product";
    
    // Clear values
    document.getElementById("prod-id").value = "";
    document.getElementById("prod-name").value = "";
    document.getElementById("prod-category").value = "makhana";
    document.getElementById("prod-price").value = "";
    document.getElementById("prod-description").value = "";
    document.getElementById("prod-badge").value = "";
    
    // Add standard weight options config in textarea
    document.getElementById("prod-weights").value = JSON.stringify([
      { "label": "100g Jar", "priceOffset": 0 },
      { "label": "250g Jar", "priceOffset": 250 }
    ], null, 2);

    const modal = document.getElementById("product-crud-modal");
    if (modal) modal.classList.add("active");
  },

  openEditProductModal(productId) {
    const products = ShreeStore.get("products") || [];
    const prod = products.find(p => p.id === productId);
    if (!prod) return;

    const formTitle = document.getElementById("product-form-title");
    if (formTitle) formTitle.innerText = "Edit Luxury Product";

    document.getElementById("prod-id").value = prod.id;
    document.getElementById("prod-name").value = prod.name;
    document.getElementById("prod-category").value = prod.category;
    document.getElementById("prod-price").value = prod.price;
    document.getElementById("prod-description").value = prod.description;
    document.getElementById("prod-badge").value = prod.badge || "";
    document.getElementById("prod-weights").value = JSON.stringify(prod.weightOptions, null, 2);

    const modal = document.getElementById("product-crud-modal");
    if (modal) modal.classList.add("active");
  },

  saveProduct(e) {
    e.preventDefault();
    const id = document.getElementById("prod-id").value;
    const name = document.getElementById("prod-name").value;
    const category = document.getElementById("prod-category").value;
    const price = parseFloat(document.getElementById("prod-price").value);
    const description = document.getElementById("prod-description").value;
    const badge = document.getElementById("prod-badge").value;
    const weightsRaw = document.getElementById("prod-weights").value;

    let weightOptions = [];
    try {
      weightOptions = JSON.parse(weightsRaw);
    } catch(err) {
      alert("Invalid JSON format for weight options. Please verify.");
      return;
    }

    const products = ShreeStore.get("products") || [];

    if (id) {
      // Edit
      const index = products.findIndex(p => p.id === id);
      if (index !== -1) {
        products[index] = {
          ...products[index],
          name,
          category,
          price,
          description,
          badge,
          weightOptions
        };
      }
    } else {
      // Create
      const newId = category + "-" + Date.now();
      // Use image placeholder or match category asset
      let image = "assets/category_makhana.png";
      if (category === "dryfruits") image = "assets/category_dryfruits.png";
      if (category === "hampers") image = "assets/category_hampers.png";

      products.push({
        id: newId,
        name,
        category,
        categoryName: category === "makhana" ? "Makhana Special" : category === "dryfruits" ? "Dry Fruits" : "Luxury Hampers",
        price,
        description,
        image,
        rating: 5.0,
        reviewsCount: 0,
        weightOptions,
        inStock: true,
        featured: false,
        badge
      });
    }

    ShreeStore.set("products", products);
    document.getElementById("product-crud-modal").classList.remove("active");
    this.renderInventoryTab();
    
    // Notify main app to update catalogs
    if (window.ShreeApp && window.ShreeApp.renderShopCatalog) {
      window.ShreeApp.renderShopCatalog();
    }
    if (window.ShreeApp && window.ShreeApp.renderFeaturedProducts) {
      window.ShreeApp.renderFeaturedProducts();
    }
  },

  deleteProduct(productId) {
    if (confirm("Are you sure you want to delete this product from luxury inventory?")) {
      let products = ShreeStore.get("products") || [];
      products = products.filter(p => p.id !== productId);
      ShreeStore.set("products", products);
      this.renderInventoryTab();
      
      // Notify main app
      if (window.ShreeApp && window.ShreeApp.renderShopCatalog) {
        window.ShreeApp.renderShopCatalog();
      }
      if (window.ShreeApp && window.ShreeApp.renderFeaturedProducts) {
        window.ShreeApp.renderFeaturedProducts();
      }
    }
  }
};

window.AdminDashboard = AdminDashboard;
