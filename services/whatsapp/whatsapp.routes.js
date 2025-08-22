const express = require("express");
const router = express.Router();
const { ensureClient, qrStore, readyStore, waitForChatsReady, qrcode } = require("./whatsapp.client");

// Helpers
function getTenantId(req) {
  if (req.headers["x-tenant-id"]) return String(req.headers["x-tenant-id"]);
  if (req.params.tenantId) return String(req.params.tenantId);
  throw new Error("No tenantId provided");
}

// Session status
router.get("/session/:tenantId/status", async (req, res) => {
  try {
    const tenantId = getTenantId(req);
    ensureClient(tenantId);
    const isReady = !!readyStore.get(tenantId);
    const qr = qrStore.get(tenantId) || null;
    const qrDataURL = qr ? await qrcode.toDataURL(qr) : null;
    res.json({ tenantId, ready: isReady, qr: !!qr, qrDataURL });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// Send message
router.post("/api/:tenantId/send", async (req, res) => {
  try {
    const tenantId = getTenantId(req);
    const { number, message } = req.body;
    if (!number || !message) throw new Error("number & message required");
    const client = ensureClient(tenantId);
    const chatId = number.includes("@c.us") ? number : `${number}@c.us`;
    await client.sendMessage(chatId, message);
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ ok: false, error: e.message }); }
});

// Create group
router.post("/api/:tenantId/create-group", async (req, res) => {
  try {
    const tenantId = getTenantId(req);
    const { name, members = [] } = req.body;
    if (!name || !members.length) throw new Error("name & members required");
    const client = ensureClient(tenantId);
    const ids = members.map(n => (n.includes("@c.us") ? n : `${n}@c.us`));
    const group = await client.createGroup(name, ids);
    res.json({ ok: true, group });
  } catch (e) { res.status(400).json({ ok: false, error: e.message }); }
});

// Get chats
router.get("/api/:tenantId/get-chats", async (req, res) => {
  try {
    const tenantId = getTenantId(req);
    const client = ensureClient(tenantId);
    const chats = await waitForChatsReady(client);
    const formatted = chats.map(c => ({
      id: c.id._serialized,
      name: c.name || c.formattedTitle || c.id.user,
      isGroup: c.isGroup,
    }));
    res.json({ ok: true, chats: formatted });
  } catch (e) { res.status(400).json({ ok: false, error: e.message }); }
});


// Get messages from a chat
router.get("/api/:tenantId/get-messages/:chatId", async (req, res) => {
    try {
    const tenantId = getTenantId(req);
    const client = ensureClient(tenantId);
    const { chatId } = req.params;

    if (!chatId) throw new Error("chatId required");

    const chat = await client.getChatById(chatId);
    const messages = await chat.fetchMessages({ limit: 10 }); // adjust as needed

    const formatted = messages.map(m => ({
      id: m.id._serialized,
      from: m.from,
      to: m.to,
      body: m.body,
      timestamp: m.timestamp,
      type: m.type,
      ack: m.ack, // delivery/read status
      fromMe: m.fromMe,
    }));

    res.json({ ok: true, messages: formatted });
  } catch (e) {
    res.status(400).json({ ok: false, error: e.message });
  }
});

module.exports = router;
