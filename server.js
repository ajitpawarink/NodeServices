const express = require("express");
const app = express();

app.use(express.json());

//// Import service routes
const whatsappRoutes = require("./services/whatsapp/whatsapp.routes");
const notificationRoutes = require("./services/notifications/notification.routes");
const mediaRoutes = require("./services/media/media.routes");

////Mount services with prefixes
app.use("/whatsapp", whatsappRoutes);
app.use("/notifications", notificationRoutes);
app.use("/media", mediaRoutes);

// Health check
app.get("/health", (_, res) => res.json({ ok: true }));

// Start server
app.listen(3001, () => console.log("🚀 Node Services API Gateway running on :3001"));