import React, { useState, useEffect } from "react";
import { Purchases, LOG_LEVEL } from "@revenuecat/purchases-capacitor";
import { SplashScreen } from "@capacitor/splash-screen";

interface CustomerInfo {
  originalAppUserId: string;
  entitlements: {
    active: { [key: string]: any };
  };
}

interface Product {
  identifier: string;
  title?: string;
  description?: string;
  priceString?: string;
  price?: number;
}

interface Package {
  identifier: string;
  product: Product;
  packageType?: string;
  offeringIdentifier?: string;
}

interface Offering {
  current?: {
    availablePackages: Package[];
  };
}

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState("");
  const [isConfigured, setIsConfigured] = useState(false);
  const [offerings, setOfferings] = useState<Offering | null>(null);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    SplashScreen.hide();
  }, []);

  const showStatus = (
    message: string,
    type: "loading" | "success" | "error" = "loading"
  ) => {
    setStatus(message);
    setTimeout(() => setStatus(""), 5000);
  };

  const configureRevenueCat = async () => {
    if (!apiKey.trim()) {
      showStatus("Please enter your RevenueCat API key", "error");
      return;
    }

    try {
      setLoading(true);
      showStatus("Configuring RevenueCat...", "loading");

      // Enable debug logging first
      await Purchases.setLogLevel({ level: LOG_LEVEL.DEBUG });

      // Log configuration details for debugging
      console.log("🔧 Configuring RevenueCat with:");
      console.log("📱 Bundle ID: com.BabyPodcastAi.app");
      console.log("🔑 API Key:", apiKey.trim().substring(0, 20) + "...");

      await Purchases.configure({
        apiKey: apiKey.trim(),
        appUserID: `demo-user-${Date.now()}`, // Generate unique user ID for demo
      });

      // Log success and check if configured
      const isConfigured = await Purchases.isConfigured();
      console.log("✅ RevenueCat configured:", isConfigured);

      setIsConfigured(true);
      showStatus("RevenueCat configured successfully!", "success");
    } catch (error: any) {
      console.error("❌ Configuration failed:", error);
      console.error("Error details:", error.code, error.message);
      showStatus(`Configuration failed: ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      showStatus("Fetching products...", "loading");

      console.log("🛒 Fetching offerings from RevenueCat...");
      const result = await Purchases.getOfferings();

      console.log("📦 Raw offerings result:", JSON.stringify(result, null, 2));
      console.log("🎯 Current offering:", result.current);
      console.log(
        "📱 Available packages:",
        result.current?.availablePackages?.length || 0
      );

      if (result.current?.availablePackages) {
        result.current.availablePackages.forEach((pkg, index) => {
          console.log(`📋 Package ${index + 1}:`, {
            identifier: pkg.identifier,
            productId: pkg.product.identifier,
            title: pkg.product.title,
            price: pkg.product.priceString || pkg.product.price,
          });
        });
      }

      setOfferings(result);
      showStatus("Products fetched successfully!", "success");
    } catch (error: any) {
      console.error("❌ Failed to fetch products:", error);
      console.error(
        "Error details:",
        error.code,
        error.message,
        error.underlyingErrorMessage
      );
      showStatus(`Failed to fetch products: ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const checkSubscriptionStatus = async () => {
    try {
      setLoading(true);
      showStatus("Checking subscription status...", "loading");

      const info = await Purchases.getCustomerInfo();
      setCustomerInfo(info);

      showStatus("Status checked successfully!", "success");
    } catch (error: any) {
      console.error("Failed to check status:", error);
      showStatus(`Failed to check status: ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const purchaseProduct = async (packageIdentifier: string) => {
    try {
      setLoading(true);
      showStatus("Processing purchase...", "loading");

      console.log("🛒 Starting purchase for package:", packageIdentifier);

      // Find the package from our offerings
      const packageToPurchase = offerings?.current?.availablePackages?.find(
        (pkg) => pkg.identifier === packageIdentifier
      );

      if (!packageToPurchase) {
        throw new Error(
          `Package with identifier '${packageIdentifier}' not found`
        );
      }

      console.log("📦 Found package to purchase:", {
        identifier: packageToPurchase.identifier,
        productId: packageToPurchase.product.identifier,
        title: packageToPurchase.product.title,
      });

      // Use the correct RevenueCat Capacitor API
      console.log("🔧 Using purchasePackage with package object...");

      const result = await Purchases.purchasePackage({
        aPackage: packageToPurchase,
      });

      console.log("✅ Purchase successful:", result);
      setCustomerInfo(result.customerInfo);

      showStatus("Purchase successful!", "success");
    } catch (error: any) {
      console.error("❌ Purchase failed:", error);
      console.error(
        "Error details:",
        error.code,
        error.message,
        error.underlyingErrorMessage
      );

      // Handle user cancellation gracefully
      if (
        error.code === "1" ||
        error.message?.includes("cancelled") ||
        error.message?.includes("canceled")
      ) {
        showStatus("Purchase was cancelled", "error");
      } else {
        showStatus(`Purchase failed: ${error.message}`, "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        padding: "20px",
        maxWidth: "800px",
        margin: "0 auto",
      }}
    >
      <h1
        style={{ color: "#007AFF", textAlign: "center", marginBottom: "30px" }}
      >
        RevenueCat React Demo
      </h1>

      <div style={{ marginBottom: "20px" }}>
        <h2>Setup</h2>
        <p>
          Get your API key from{" "}
          <a
            href="https://app.revenuecat.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            RevenueCat Dashboard
          </a>
        </p>

        <div style={{ marginBottom: "15px" }}>
          <input
            type="text"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Enter your RevenueCat API Key"
            style={{
              width: "100%",
              padding: "10px",
              border: "1px solid #ddd",
              borderRadius: "4px",
              fontSize: "16px",
              marginBottom: "10px",
            }}
          />
          <button
            onClick={configureRevenueCat}
            disabled={loading}
            style={{
              padding: "12px 20px",
              backgroundColor: loading ? "#ccc" : "#34C759",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: "16px",
              width: "100%",
            }}
          >
            {loading ? "Configuring..." : "Configure RevenueCat"}
          </button>
        </div>
      </div>

      {status && (
        <div
          style={{
            padding: "15px",
            borderRadius: "8px",
            margin: "10px 0",
            backgroundColor:
              status.includes("failed") || status.includes("error")
                ? "#F8D7DA"
                : status.includes("success")
                ? "#D4EDDA"
                : "#FFF3CD",
            color:
              status.includes("failed") || status.includes("error")
                ? "#721C24"
                : status.includes("success")
                ? "#155724"
                : "#856404",
          }}
        >
          {status}
        </div>
      )}

      {isConfigured && (
        <div style={{ marginBottom: "20px" }}>
          <h2>Products & Subscriptions</h2>
          <div
            style={{
              display: "flex",
              gap: "10px",
              marginBottom: "20px",
              flexWrap: "wrap",
            }}
          >
            <button
              onClick={fetchProducts}
              disabled={loading}
              style={{
                padding: "12px 20px",
                backgroundColor: loading ? "#ccc" : "#007AFF",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: loading ? "not-allowed" : "pointer",
                fontSize: "16px",
              }}
            >
              Fetch Products
            </button>
            <button
              onClick={checkSubscriptionStatus}
              disabled={loading}
              style={{
                padding: "12px 20px",
                backgroundColor: loading ? "#ccc" : "#007AFF",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: loading ? "not-allowed" : "pointer",
                fontSize: "16px",
              }}
            >
              Check Status
            </button>
          </div>

          {offerings?.current?.availablePackages && (
            <div>
              {offerings.current.availablePackages.map((pkg) => (
                <div
                  key={pkg.identifier}
                  style={{
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    padding: "20px",
                    margin: "15px 0",
                    backgroundColor: "#f9f9f9",
                  }}
                >
                  <h3>{pkg.product.title || pkg.identifier}</h3>
                  <p style={{ color: "#666", marginBottom: "10px" }}>
                    {pkg.product.description || "No description available"}
                  </p>
                  <p
                    style={{
                      fontSize: "18px",
                      fontWeight: "bold",
                      color: "#007AFF",
                      marginBottom: "15px",
                    }}
                  >
                    {pkg.product.priceString ||
                      `$${
                        pkg.product.price ? pkg.product.price / 100 : "0.00"
                      }`}
                  </p>
                  <button
                    onClick={() => purchaseProduct(pkg.identifier)}
                    disabled={loading}
                    style={{
                      padding: "12px 20px",
                      backgroundColor: loading ? "#ccc" : "#007AFF",
                      color: "white",
                      border: "none",
                      borderRadius: "8px",
                      cursor: loading ? "not-allowed" : "pointer",
                      fontSize: "16px",
                    }}
                  >
                    {loading ? "Processing..." : "Purchase"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {customerInfo && (
        <div style={{ marginTop: "30px" }}>
          <h2>Current User Info</h2>
          <div
            style={{
              padding: "15px",
              borderRadius: "8px",
              backgroundColor: "#D4EDDA",
              color: "#155724",
              border: "1px solid #C3E6CB",
            }}
          >
            <p>
              <strong>User ID:</strong> {customerInfo.originalAppUserId}
            </p>
            <p>
              <strong>Active Subscriptions:</strong>{" "}
              {Object.keys(customerInfo.entitlements.active).length}
            </p>
            <p>
              <strong>Entitlements:</strong>{" "}
              {Object.keys(customerInfo.entitlements.active).join(", ") ||
                "None"}
            </p>
          </div>
        </div>
      )}

      <div
        style={{
          marginTop: "30px",
          padding: "15px",
          backgroundColor: "#f4f4f4",
          borderRadius: "8px",
        }}
      >
        <h3>Live Reload Status: ✅ Active</h3>
        <p>
          Changes to this React component will automatically reload in your iOS
          app!
        </p>
        <p>
          <strong>iOS Live Reload:</strong> Make changes to this file and watch
          them appear instantly on your device.
        </p>
      </div>
    </div>
  );
};

export default App;
