# RevenueCat Capacitor Demo

A comprehensive demo application showing how to integrate RevenueCat for in-app purchases and subscriptions using Capacitor.

## 🚀 Features

- ✅ RevenueCat SDK integration
- ✅ Product fetching and display
- ✅ Subscription purchasing flow
- ✅ Customer info and entitlement checking
- ✅ Cross-platform support (iOS, Android, Web)
- ✅ Modern UI with real-time status updates

## 📋 Prerequisites

1. **RevenueCat Account**: Create a free account at [RevenueCat Dashboard](https://app.revenuecat.com)
2. **API Key**: Get your API key from the RevenueCat project settings
3. **Products**: Set up products in your RevenueCat dashboard (see below)

## 🛠️ Installation & Setup

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Build the Project
```bash
pnpm run build
```

### 3. Sync Capacitor Platforms
```bash
npx cap sync
```

## 🎯 How to Use the Demo

### Web Testing
1. Start the development server:
```bash
pnpm run start
```
2. Open your browser to `http://localhost:5173`
3. Enter your RevenueCat API key in the input field
4. Click "Configure RevenueCat"
5. Test the features!

### Mobile Testing

#### iOS
```bash
npx cap run ios
```

#### Android
```bash
npx cap run android
```

## 📦 Setting Up Products in RevenueCat

1. Go to your [RevenueCat Dashboard](https://app.revenuecat.com)
2. Navigate to **Products** section
3. Create products with these example IDs:
   - `com.example.monthly` - Monthly subscription
   - `com.example.yearly` - Yearly subscription
   - `com.example.lifetime` - One-time purchase

4. Configure pricing and descriptions for each product
5. Create an **Offering** and add your products to it

## 🔧 Configuration

### RevenueCat Setup
```javascript
await Purchases.configure({
  apiKey: "your_api_key_here",
  appUserID: "optional_user_id"
});
```

### Fetch Products
```javascript
const offerings = await Purchases.getOfferings();
```

### Make a Purchase
```javascript
const result = await Purchases.purchasePackage({ identifier: "monthly" });
```

### Check Subscription Status
```javascript
const customerInfo = await Purchases.getCustomerInfo();
```

## 🏗️ Project Structure

```
src/
├── js/
│   └── capacitor-welcome.js    # Main demo component
├── css/
│   └── style.css              # Additional styles
├── index.html                 # Main HTML file
└── assets/                   # Static assets
```

## 📱 Platform-Specific Notes

### iOS
- In-App Purchase capability is automatically enabled by RevenueCat plugin
- Swift 5.0+ is required (automatically configured)

### Android
- Launch mode is set to `singleTask` (compatible with RevenueCat)
- Internet permission is automatically included

### Web
- Works in sandbox mode for testing
- Full purchase flow available

## 🐛 Troubleshooting

### Common Issues

1. **"No offerings available"**
   - Make sure you have products set up in RevenueCat
   - Verify your API key is correct
   - Check that products are added to an offering

2. **iOS Build Issues**
   - Ensure CocoaPods is updated: `pod repo update`
   - Check that In-App Purchase capability is enabled in Xcode

3. **Android Build Issues**
   - Verify AndroidManifest.xml has correct launchMode
   - Ensure minimum SDK version is met

### Debug Mode
The app runs RevenueCat in debug mode by default, which provides detailed console logging.

## 📚 Resources

- [RevenueCat Documentation](https://docs.revenuecat.com)
- [Capacitor Documentation](https://capacitorjs.com)
- [RevenueCat Capacitor Plugin](https://github.com/RevenueCat/purchases-capacitor)

## 🤝 Contributing

Feel free to modify this demo for your specific use case!

## 📄 License

This demo is provided as-is for educational purposes.