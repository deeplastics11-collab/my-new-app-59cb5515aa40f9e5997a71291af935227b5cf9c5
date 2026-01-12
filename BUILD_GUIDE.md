# DFMS Fleet Pro - Build & Installation Guide

## 📱 Android App (APK)

### Method 1: Build Locally (Requires Android SDK)
```bash
# Install EAS CLI globally
npm install -g eas-cli

# Login to Expo account
eas login

# Build APK locally
eas build -p android --profile preview --local
```

### Method 2: Cloud Build (Recommended)
```bash
# Install EAS CLI globally
npm install -g eas-cli

# Login to Expo account
eas login

# Build APK in the cloud
eas build -p android --profile preview
```

### Method 3: Development Build (For Testing)
```bash
# Run on connected Android device/emulator
npx expo run:android
```

The APK will be generated in:
- Local build: `./build/` folder
- Cloud build: Download link provided after build completes

---

## 🖥️ Windows Desktop App (Admin Dashboard)

### Prerequisites
- Node.js 18+ installed
- Windows 10/11

### Build Steps

1. **Navigate to desktop app folder:**
```bash
cd admin-dashboard-desktop
```

2. **Install dependencies:**
```bash
npm install
```

3. **Build the application:**
```bash
# Build installer + portable version
npm run build:win

# Or just portable version
npm run build:portable
```

4. **Find your builds in:**
```
admin-dashboard-desktop/dist/
├── DFMS Fleet Pro Admin-Setup-1.0.0.exe    (Installer)
└── DFMS Fleet Pro Admin-Portable-1.0.0.exe (Portable)
```

### Run in Development Mode
```bash
cd admin-dashboard-desktop
npm install
npm start
```

---

## 🚀 Quick Build (Windows)

Simply double-click `BUILD.bat` in the project root folder and follow the prompts!

---

## 📋 System Requirements

### Android App
- Android 6.0 (API 23) or higher
- ~50MB storage space
- Internet connection (optional, for data sync)

### Windows Desktop App
- Windows 10/11 (64-bit)
- ~150MB storage space
- 4GB RAM minimum
- Internet connection (optional)

---

## 🔧 Troubleshooting

### Android Build Issues
1. Make sure you have Java JDK 17 installed
2. Set JAVA_HOME environment variable
3. Install Android SDK and set ANDROID_HOME

### Windows Build Issues
1. Run `npm cache clean --force`
2. Delete `node_modules` and run `npm install` again
3. Make sure Visual C++ Build Tools are installed

---

## 📦 Distribution

### Android
- Share the APK file directly
- Users enable "Install from Unknown Sources" in settings
- Upload to Google Play Store for official distribution

### Windows
- Share the installer (.exe) or portable version
- Installer creates Start Menu and Desktop shortcuts
- Portable version runs without installation

---

© 2026 DFMS Fleet Pro. All rights reserved.
