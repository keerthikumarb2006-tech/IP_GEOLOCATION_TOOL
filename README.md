# IP GEOLOCATION TOOL 🌐

A professional, high-performance IP geolocation and network intelligence tool built with React, Node.js, and Tailwind CSS.

## 🚀 Features

- **Instant IP Lookup**: Enter any IPv4 or IPv6 address to get detailed info.
- **Auto-Detection**: One-click detection of your own public IP address.
- **Detailed Data**:
  - Country, City, Region, and Postal Code.
  - Precise Latitude/Longitude coordinates.
  - ASN (Autonomous System Number) and ISP provider data.
- **Visual Mapping**: Integrated Google Maps preview with a clean, darkened UI.
- **One-Click Actions**: Use the copy-to-clipboard button or jump directly to Google Maps.
- **Modern UI**: Dark-themed, responsive interface designed for network professionals.

## 🛠️ Tech Stack

- **Frontend**: React 19, Tailwind CSS 4, Lucide Icons, Framer Motion.
- **Backend**: Express.js (Node.js).
- **External API**: ip-api.com (Professional data endpoint).
- **Deployment**: Optimized for Vercel and standard Node.js environments.

## 💻 Local Setup

1. **Clone the repository**:
   ```bash
   git clone <your-repo-url>
   cd ip-geolocation-tool
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run in development mode**:
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`.

## 📦 Deployment

### Vercel (Recommended)
This project is pre-configured for Vercel using `vercel.json` and the `/api` serverless function.
1. Push your code to GitHub.
2. Import the project into Vercel.
3. It will auto-detect the configuration and deploy.

### Manual Server
1. Build the project:
   ```bash
   npm run build
   ```
2. Start the production server:
   ```bash
   npm start
   ```

## 📝 License
MIT License - Feel free to use and modify for your own projects.
