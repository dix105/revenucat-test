import { SplashScreen } from "@capacitor/splash-screen";
import { Purchases, LOG_LEVEL } from "@revenuecat/purchases-capacitor";

window.customElements.define(
  "capacitor-welcome",
  class extends HTMLElement {
    constructor() {
      super();

      SplashScreen.hide();

      const root = this.attachShadow({ mode: "open" });

      root.innerHTML = `
    <style>
      :host {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";
        display: block;
        width: 100%;
        height: 100%;
      }
      h1, h2, h3, h4, h5 {
        text-transform: uppercase;
      }
      .button {
        display: inline-block;
        padding: 12px 20px;
        background-color: #007AFF;
        color: #fff;
        font-size: 1em;
        border: 0;
        border-radius: 8px;
        text-decoration: none;
        cursor: pointer;
        margin: 5px;
        min-width: 120px;
      }
      .button:hover {
        background-color: #0056CC;
      }
      .button:disabled {
        background-color: #ccc;
        cursor: not-allowed;
      }
      .success {
        background-color: #34C759;
      }
      .success:hover {
        background-color: #28A745;
      }
      .danger {
        background-color: #FF3B30;
      }
      .danger:hover {
        background-color: #CC2D24;
      }
      main {
        padding: 20px;
        max-width: 800px;
        margin: 0 auto;
      }
      main hr {
        height: 1px;
        background-color: #eee;
        border: 0;
        margin: 20px 0;
      }
      main h1 {
        font-size: 1.8em;
        text-transform: uppercase;
        letter-spacing: 1px;
        color: #007AFF;
        text-align: center;
      }
      main h2 {
        font-size: 1.3em;
        margin-top: 30px;
      }
      main h3 {
        font-size: 1.1em;
        color: #666;
      }
      main p {
        color: #333;
        line-height: 1.6;
      }
      .status {
        padding: 15px;
        border-radius: 8px;
        margin: 10px 0;
        font-weight: bold;
      }
      .status.loading {
        background-color: #FFF3CD;
        color: #856404;
        border: 1px solid #FFEAA7;
      }
      .status.success {
        background-color: #D4EDDA;
        color: #155724;
        border: 1px solid #C3E6CB;
      }
      .status.error {
        background-color: #F8D7DA;
        color: #721C24;
        border: 1px solid #F5C6CB;
      }
      .product-card {
        border: 1px solid #ddd;
        border-radius: 8px;
        padding: 20px;
        margin: 15px 0;
        background-color: #f9f9f9;
      }
      .product-title {
        font-size: 1.2em;
        font-weight: bold;
        margin-bottom: 10px;
      }
      .product-price {
        font-size: 1.4em;
        color: #007AFF;
        font-weight: bold;
        margin-bottom: 15px;
      }
      .product-description {
        color: #666;
        margin-bottom: 15px;
      }
      .api-key-input {
        width: 100%;
        padding: 10px;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 1em;
        margin: 10px 0;
      }
      .code-block {
        background-color: #f4f4f4;
        padding: 15px;
        border-radius: 4px;
        font-family: 'Courier New', monospace;
        font-size: 0.9em;
        overflow-x: auto;
        margin: 10px 0;
      }
    </style>
    <div>
      <capacitor-welcome-titlebar>
        <h1>RevenueCat Demo</h1>
      </capacitor-welcome-titlebar>
      <main>
        <p>
          Welcome to the RevenueCat Capacitor Demo! This app demonstrates how to integrate RevenueCat for in-app purchases and subscriptions.
        </p>

        <h2>Setup</h2>
        <p>To get started, you need a RevenueCat API key. You can get one by:</p>
        <ol>
          <li>Creating a free account at <a href="https://app.revenuecat.com" target="_blank">RevenueCat Dashboard</a></li>
          <li>Creating a new project</li>
          <li>Copying your API key from the project settings</li>
        </ol>

        <div class="code-block">
// Example configuration
await Purchases.configure({
  apiKey: "your_api_key_here",
  appUserID: "user123" // Optional
});
        </div>

        <p>
          <input type="text" id="api-key" class="api-key-input" placeholder="Enter your RevenueCat API Key" />
        </p>
        <p>
          <button class="button success" id="configure-btn">Configure RevenueCat</button>
        </p>

        <div id="status" class="status" style="display: none;"></div>

        <h2>Products & Subscriptions</h2>
        <p>
          <button class="button" id="fetch-products">Fetch Products</button>
          <button class="button" id="check-status">Check Subscription Status</button>
        </p>

        <div id="products-container"></div>

        <h2>Current User Info</h2>
        <div id="user-info" class="status" style="display: none;"></div>

        <h2>Testing Notes</h2>
        <p><strong>For Web Testing:</strong> RevenueCat works on web with sandbox mode. You'll need to set up products in your RevenueCat dashboard first.</p>
        <p><strong>For Mobile:</strong> Use <code>npx cap run ios</code> or <code>npx cap run android</code> to test on devices.</p>

        <div class="code-block">
// Example product IDs to create in RevenueCat:
- com.example.monthly
- com.example.yearly
- com.example.lifetime
        </div>
      </main>
    </div>
    `;
    }

    connectedCallback() {
      const self = this;
      let offerings = null;
      let customerInfo = null;

      const showStatus = (message, type = "loading") => {
        const statusEl = self.shadowRoot.querySelector("#status");
        statusEl.textContent = message;
        statusEl.className = `status ${type}`;
        statusEl.style.display = "block";
        setTimeout(() => {
          statusEl.style.display = "none";
        }, 5000);
      };

      const updateUserInfo = () => {
        const userInfoEl = self.shadowRoot.querySelector("#user-info");
        if (customerInfo) {
          userInfoEl.innerHTML = `
            <strong>User ID:</strong> ${customerInfo.originalAppUserId}<br>
            <strong>Active Subscriptions:</strong> ${
              Object.keys(customerInfo.entitlements.active).length
            }<br>
            <strong>Entitlements:</strong> ${
              Object.keys(customerInfo.entitlements.active).join(", ") || "None"
            }
          `;
          userInfoEl.className = "status success";
          userInfoEl.style.display = "block";
        }
      };

      const displayProducts = (offerings) => {
        const container = self.shadowRoot.querySelector("#products-container");
        container.innerHTML = "";

        if (!offerings || !offerings.current) {
          container.innerHTML =
            "<p>No offerings available. Make sure you have products configured in RevenueCat.</p>";
          return;
        }

        offerings.current.availablePackages.forEach((pkg) => {
          const productCard = document.createElement("div");
          productCard.className = "product-card";

          const product = pkg.product;
          const priceString = product.priceString || `$${product.price / 100}`;

          productCard.innerHTML = `
            <div class="product-title">${product.title || pkg.identifier}</div>
            <div class="product-price">${priceString}</div>
            <div class="product-description">${
              product.description || "No description available"
            }</div>
            <button class="button" data-package="${
              pkg.identifier
            }">Purchase</button>
          `;

          // Add purchase event listener
          const purchaseBtn = productCard.querySelector("button");
          purchaseBtn.addEventListener("click", async () => {
            try {
              purchaseBtn.disabled = true;
              purchaseBtn.textContent = "Processing...";

              const result = await Purchases.purchasePackage({
                identifier: pkg.identifier,
              });
              customerInfo = result.customerInfo;

              showStatus("Purchase successful!", "success");
              updateUserInfo();
            } catch (error) {
              console.error("Purchase failed:", error);
              showStatus(`Purchase failed: ${error.message}`, "error");
            } finally {
              purchaseBtn.disabled = false;
              purchaseBtn.textContent = "Purchase";
            }
          });

          container.appendChild(productCard);
        });
      };

      // Configure RevenueCat
      self.shadowRoot
        .querySelector("#configure-btn")
        .addEventListener("click", async () => {
          const apiKey = self.shadowRoot.querySelector("#api-key").value.trim();

          if (!apiKey) {
            showStatus("Please enter your RevenueCat API key", "error");
            return;
          }

          try {
            showStatus("Configuring RevenueCat...", "loading");

            await Purchases.setLogLevel({ level: LOG_LEVEL.DEBUG });
            await Purchases.configure({
              apiKey: apiKey,
              appUserID: `demo-user-${Date.now()}`, // Generate unique user ID for demo
            });

            showStatus("RevenueCat configured successfully!", "success");

            // Enable buttons
            self.shadowRoot.querySelector("#fetch-products").disabled = false;
            self.shadowRoot.querySelector("#check-status").disabled = false;
          } catch (error) {
            console.error("Configuration failed:", error);
            showStatus(`Configuration failed: ${error.message}`, "error");
          }
        });

      // Fetch products
      self.shadowRoot
        .querySelector("#fetch-products")
        .addEventListener("click", async () => {
          try {
            showStatus("Fetching products...", "loading");

            offerings = await Purchases.getOfferings();
            displayProducts(offerings);

            showStatus("Products fetched successfully!", "success");
          } catch (error) {
            console.error("Failed to fetch products:", error);
            showStatus(`Failed to fetch products: ${error.message}`, "error");
          }
        });

      // Check subscription status
      self.shadowRoot
        .querySelector("#check-status")
        .addEventListener("click", async () => {
          try {
            showStatus("Checking subscription status...", "loading");

            customerInfo = await Purchases.getCustomerInfo();
            updateUserInfo();

            showStatus("Status checked successfully!", "success");
          } catch (error) {
            console.error("Failed to check status:", error);
            showStatus(`Failed to check status: ${error.message}`, "error");
          }
        });

      // Initially disable buttons until configured
      self.shadowRoot.querySelector("#fetch-products").disabled = true;
      self.shadowRoot.querySelector("#check-status").disabled = true;
    }
  }
);

window.customElements.define(
  "capacitor-welcome-titlebar",
  class extends HTMLElement {
    constructor() {
      super();
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `
    <style>
      :host {
        position: relative;
        display: block;
        padding: 15px 15px 15px 15px;
        text-align: center;
        background-color: #007AFF;
      }
      ::slotted(h1) {
        margin: 0;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";
        font-size: 0.9em;
        font-weight: 600;
        color: #fff;
      }
    </style>
    <slot></slot>
    `;
    }
  }
);
