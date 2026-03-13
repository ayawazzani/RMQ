const express = require("express");
const amqp = require("amqplib");

const app = express();
app.use(express.json());

const USERNAME = "ecomv1_fs2032026_rmg";
const PASSWORD = "AYAwazzani00";
const HOST = "rabbitmq-ecomv1.alwaysdata.net"; 
const VHOST = "ecomv1_fs2032026";

const RABBIT_URL = `amqp://${USERNAME}:${PASSWORD}@${HOST}:5672/${VHOST}`;
const QUEUE = "order_created";

let channel;

async function initRabbit() {
  const conn = await amqp.connect(RABBIT_URL);
  channel = await conn.createChannel();
  await channel.assertQueue(QUEUE, { durable: true });
  console.log("RabbitMQ OK. Queue prête:", QUEUE);
}

app.post("/orders", async (req, res) => {
  try {
    const { email, total } = req.body;
    const order = { orderId: Date.now(), email, total, createdAt: new Date().toISOString() };
    const payload = Buffer.from(JSON.stringify(order));
    channel.sendToQueue(QUEUE, payload, { persistent: true });
    res.status(201).json({ message: "Commande créée. Email sera envoyé en arrière-plan.", order });
  } catch (err) {
    console.error("Error /orders:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

initRabbit()
  .then(() => app.listen(3000, () => console.log("orders-api sur http://localhost:3000")))
  .catch(e => { console.error("RabbitMQ init failed:", e.message); process.exit(1); });