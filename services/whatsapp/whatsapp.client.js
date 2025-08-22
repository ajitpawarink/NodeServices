const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode");

const clients = new Map();
const qrStore = new Map();
const readyStore = new Map();

function ensureClient(tenantId) {
  if (!tenantId) throw new Error("tenantId required");
  if (clients.has(tenantId)) return clients.get(tenantId);

  const client = new Client({
    authStrategy: new LocalAuth({
      clientId: tenantId,
      dataPath: "./sessions"
    }),
    puppeteer: { headless: true, args: ["--no-sandbox"] }
  });

  client.on("qr", (qr) => {
    qrStore.set(tenantId, qr);
    readyStore.set(tenantId, false);
  });

  client.on("ready", () => {
    readyStore.set(tenantId, true);
    qrStore.delete(tenantId);
    console.log(`✅ [${tenantId}] WhatsApp ready`);
  });

  client.on("disconnected", (reason) => {
    console.log(`⚠️ [${tenantId}] disconnected: ${reason}`);
    readyStore.set(tenantId, false);
  });

  client.initialize();
  clients.set(tenantId, client);
  return client;
}

async function waitForChatsReady(client, maxRetries = 10, delay = 2000) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const chats = await client.getChats();
      if (chats && chats.length > 0) return chats;
    } catch (_) {}
    await new Promise(r => setTimeout(r, delay));
  }
  throw new Error("Chats not ready after waiting");
}

module.exports = { ensureClient, qrStore, readyStore, waitForChatsReady, qrcode };
