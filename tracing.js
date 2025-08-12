// tracing.js
// Konfigurasi OpenTelemetry

const { NodeSDK } = require('@opentelemetry/sdk-node');
const { ConsoleSpanExporter } = require('@opentelemetry/sdk-trace-base');
const { Resource } = require('@opentelemetry/resources');
const { SEMRESATTRS_SERVICE_NAME } = require('@opentelemetry/semconv');
const { JaegerExporter } = require('@opentelemetry/exporter-jaeger');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');

// Konfigurasi Jaeger Exporter
const exporter = new JaegerExporter({
  host: 'jaeger', // Host Jaeger dari docker-compose
  port: 6832,
});

// Konfigurasi SDK OpenTelemetry
const sdk = new NodeSDK({
  resource: new Resource({
    [SEMRESATTRS_SERVICE_NAME]: process.env.OTEL_SERVICE_NAME || 'my-api',
  }),
  spanProcessor: new ConsoleSpanExporter(), // Untuk debugging di konsol
  traceExporter: exporter,
  instrumentations: [getNodeAutoInstrumentations()],
});

sdk.start();

console.log('OpenTelemetry SDK berhasil dimulai dan terhubung ke Jaeger.');

// Tambahkan handler shutdown
process.on('SIGTERM', () => {
  sdk.shutdown()
    .then(() => console.log('Tracing terminated'))
    .catch((error) => console.log('Error terminating tracing', error))
    .finally(() => process.exit(0));
});
