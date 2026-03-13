const amqp = require("amqplib");

const USERNAME = "ecomv1_fs2032026_rmg";
const PASSWORD = "AYAwazzani00";
const HOST = "rabbitmq-ecomv1.alwaysdata.net"; 
const VHOST = "ecomv1_fs2032026";

const RABBIT_URL = `amqp://${USERNAME}:${PASSWORD}@${HOST}:5672/${VHOST}`;
const QUEUE = "order_created";

async function start() {
  const conn = await amqp.connect(RABBIT_URL);
  const channel = await conn.createChannel();
  await channel.assertQueue(QUEUE, { durable: true });
  channel.prefetch(1);
  console.log("email-worker prêt. En attente...");

  channel.consume(QUEUE, async (msg) => {
    if (!msg) return;
    try {
      const order = JSON.parse(msg.content.toString());
      console.log("Envoi email (simulé) pour:", order.orderId, "->", order.email);
      await new Promise(r => setTimeout(r, 1500)); // simulation
      console.log("Email envoyé (simulé) pour:", order.orderId);
      channel.ack(msg);
    } catch (e) {
      console.error("Worker error:", e.message);
      channel.nack(msg, false, true);
    }
  }, { noAck: false });
}

start().catch(e => { console.error("Worker failed:", e.message); process.exit(1); });