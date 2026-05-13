import express from "express";
import path from "path";
import axios from "axios";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API Route: Geolocation Lookup
  app.get("/api/locate", async (req, res) => {
    try {
      const { ip } = req.query;
      
      // Get client IP from headers (standard for proxies like Vercel/Nginx) or fall back to remote address
      const forwarded = req.headers["x-forwarded-for"];
      const detectedIp = typeof forwarded === 'string' ? forwarded.split(',')[0] : req.socket.remoteAddress;
      
      // If ip is 'auto', use the detected client IP. Otherwise use the provided IP.
      const queryIp = (ip === "auto" || !ip) ? detectedIp : ip;
      
      // Filter out local/internal IPs for the API call (ip-api.com won't resolve 127.0.0.1 or ::1)
      const finalIp = (queryIp === '::1' || queryIp === '127.0.0.1') ? '' : queryIp;
      
      const response = await axios.get(`http://ip-api.com/json/${finalIp}?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,query`);
      
      if (response.data.status === "fail") {
        return res.status(400).json({ error: response.data.message || "Invalid IP address provided." });
      }

      res.json(response.data);
    } catch (error) {
      console.error("Geolocation API Error:", error);
      res.status(500).json({ error: "Internal server error occurred while fetching geolocation data." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[GeoGuard] Server running on http://localhost:${PORT}`);
  });
}

startServer();
