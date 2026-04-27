import express from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";

const DB_FILE = path.join(process.cwd(), "db.json");

const defaultDb = {
  settings: {
    salonName: "Studio Marina Hair",
    phone: "11 96646-2521",
    googleReviewUrl: "https://www.google.com/search?q=studio+marina+hair&oq=studio+marina+hair&gs_lcrp=EgZjaHJvbWUqBggAEEUYOzIGCAAQRRg7MgYIARBFGDwyBggCEEUYPDIGCAMQRRg80gEIMjM5NWowajeoAgCwAgA&sourceid=chrome&ie=UTF-8&sei=7njradjaNd7n1sQPosiX8Aoe",
    instagram: "@hair.studio.marina",
    bannerUrl: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
  },
  loyaltySettings: {
    enabled: true,
    pointsPerService: 10,
    referralBonus: 50,
    minPointsToRedeem: 100,
    discountPerPoint: 0.1
  },
  services: [
    { id: "1", name: "Corte Feminino", price: 80, duration: 60, image: "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=400&q=80", startsAt: false },
    { id: "2", name: "Escova Modeladora", price: 60, duration: 40, image: "https://images.unsplash.com/photo-1595476108010-b4d1f10d5e43?auto=format&fit=crop&w=400&q=80", startsAt: false },
    { id: "3", name: "Coloração Completa", price: 150, duration: 120, image: "https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&w=400&q=80", startsAt: false }
  ],
  appointments: [],
  clients: []
};

// Simple DB helper
function readDb() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultDb, null, 2));
  }
  try {
    const data = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
    return { ...defaultDb, ...data };
  } catch (e) {
    return defaultDb;
  }
}

function writeDb(data: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API ROUTES
  app.get("/api/data", (req, res) => {
    res.json(readDb());
  });

  app.put("/api/settings", (req, res) => {
    const db = readDb();
    db.settings = { ...db.settings, ...req.body };
    writeDb(db);
    res.json(db.settings);
  });

  app.post("/api/services", (req, res) => {
    const db = readDb();
    const newService = { id: Date.now().toString(), ...req.body };
    db.services.push(newService);
    writeDb(db);
    res.json(newService);
  });

  app.put("/api/services/:id", (req, res) => {
    const db = readDb();
    const index = db.services.findIndex((s: any) => s.id === req.params.id);
    if (index !== -1) {
      db.services[index] = { ...db.services[index], ...req.body };
      writeDb(db);
      res.json(db.services[index]);
    } else {
      res.status(404).json({ error: "Service not found" });
    }
  });

  app.delete("/api/services/:id", (req, res) => {
    const db = readDb();
    db.services = db.services.filter((s: any) => s.id !== req.params.id);
    writeDb(db);
    res.json({ success: true });
  });

  app.post("/api/appointments", (req, res) => {
    const db = readDb();
    const newAppt = { id: Date.now().toString(), createdAt: new Date().toISOString(), ...req.body };
    db.appointments.push(newAppt);
    writeDb(db);
    res.json(newAppt);
  });

  app.put("/api/loyalty-settings", (req, res) => {
    const db = readDb();
    db.loyaltySettings = { ...db.loyaltySettings, ...req.body };
    writeDb(db);
    res.json(db.loyaltySettings);
  });

  app.get("/api/clients/:phone", (req, res) => {
    const db = readDb();
    const client = db.clients.find((c: any) => c.phone === req.params.phone);
    if (client) {
      res.json(client);
    } else {
      res.status(404).json({ error: "Client not found" });
    }
  });

  app.post("/api/appointments/complete/:id", (req, res) => {
    const db = readDb();
    const apptIndex = db.appointments.findIndex((a: any) => a.id === req.params.id);
    if (apptIndex === -1) {
      return res.status(404).json({ error: "Appointment not found" });
    }

    const appt = db.appointments[apptIndex];
    let client = db.clients.find((c: any) => c.phone === appt.clientPhone);
    
    if (!client) {
      client = {
        id: Date.now().toString(),
        name: appt.clientName,
        phone: appt.clientPhone,
        points: 0,
        referrals: 0
      };
      db.clients.push(client);
    }

    // Award points
    if (db.loyaltySettings.enabled) {
      client.points += db.loyaltySettings.pointsPerService;
    }

    // Remove appointment (mark as completed by removing from active)
    db.appointments.splice(apptIndex, 1);
    
    writeDb(db);
    res.json({ success: true, points: client.points });
  });

  app.post("/api/referral/validate", (req, res) => {
    const db = readDb();
    const { referralPhone, clientPhone, clientName } = req.body;
    
    if (referralPhone === clientPhone) {
      return res.status(400).json({ error: "Indicação inválida (seu próprio número)" });
    }

    const referrer = db.clients.find((c: any) => c.phone === referralPhone);
    if (!referrer) {
      return res.status(404).json({ error: "Indicador não encontrado" });
    }

    let client = db.clients.find((c: any) => c.phone === clientPhone);
    if (client && client.referredBy) {
      return res.status(400).json({ error: "Você já foi indicado anteriormente" });
    }

    if (!client) {
      client = {
        id: Date.now().toString(),
        name: clientName,
        phone: clientPhone,
        points: 0,
        referrals: 0
      };
      db.clients.push(client);
    }

    client.referredBy = referralPhone;
    referrer.points += db.loyaltySettings.referralBonus;
    referrer.referrals += 1;

    writeDb(db);
    res.json({ success: true, bonusAdded: db.loyaltySettings.referralBonus });
  });

  app.delete("/api/appointments/:id", (req, res) => {
    const db = readDb();
    db.appointments = db.appointments.filter((a: any) => a.id !== req.params.id);
    writeDb(db);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.use("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
