// index.js (Versi dengan Solace dan OpenTelemetry)

// Pastikan tracing.js di-require paling awal
require('./tracing');

const express = require('express');
const solace = require('solclientjs');
const app = express();
const port = 3000;

// Konfigurasi Solace dari environment variables
const solaceConfig = {
  host: process.env.SOLACE_HOST || 'solace',
  vpn: process.env.SOLACE_VPN || 'default',
  username: process.env.SOLACE_USERNAME || 'admin',
  password: process.env.SOLACE_PASSWORD || 'admin',
};

// Inisialisasi Solace session
let session;
function connectToSolace() {
  const factoryProps = new solace.SolclientFactoryProperties();
  factoryProps.defaultProperties.connectRetriesVpn = 100;
  solace.SolclientFactory.init(factoryProps);

  session = solace.SolclientFactory.createSession({
    url: solaceConfig.host,
    vpnName: solaceConfig.vpn,
    userName: solaceConfig.username,
    password: solaceConfig.password,
  });

  session.on(solace.SessionEventCode.UP_NOTICE, (sessionEvent) => {
    console.log('Berhasil terhubung ke Solace!');
    subscribeToTopic();
  });

  session.on(solace.SessionEventCode.DISCONNECTED, (sessionEvent) => {
    console.log('Terputus dari Solace:', sessionEvent.infoStr);
    process.exit();
  });

  session.on(solace.SessionEventCode.MESSAGE, (message) => {
    console.log(`[Pesan diterima] Topic: ${message.getDestination().getName()}, Payload: ${message.getSdtContainer().getValue()}`);
  });

  try {
    session.connect();
  } catch (error) {
    console.error('Error saat koneksi ke Solace:', error.message);
  }
}

connectToSolace();

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hello, World! (Dengan Solace dan Tracing)');
});

// Endpoint untuk mengirim pesan ke Solace
app.post('/publish', (req, res) => {
  if (!req.body.message) {
    return res.status(400).send('Permintaan harus menyertakan "message" di body.');
  }

  const topic = solace.SolclientFactory.createTopic('my/topic/messages');
  const message = solace.SolclientFactory.createMessage();
  message.setSdtContainer(solace.SDTContainer.create(solace.SDTContainerType.TEXT_XML, req.body.message));
  
  try {
    session.send(topic, message);
    res.status(200).send('Pesan berhasil dikirim.');
  } catch (error) {
    res.status(500).send(`Gagal mengirim pesan: ${error.message}`);
  }
});

app.listen(port, () => {
  console.log(`API berjalan di http://localhost:${port}`);
});
