import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-proto';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-proto';
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { PrismaInstrumentation } from '@prisma/instrumentation';

const sdk = new NodeSDK({
  traceExporter: new OTLPTraceExporter(),
  metricReader: new PeriodicExportingMetricReader({
    exporter: new OTLPMetricExporter(),
  }),
  instrumentations: [
    getNodeAutoInstrumentations({
      '@opentelemetry/instrumentation-fs': { enabled: false },
      '@opentelemetry/instrumentation-http': {
        ignoreIncomingRequestHook: (req) => {
          const url = req.url ?? '';
          return url.startsWith('/healthz') || url.startsWith('/readyz');
        },
      },
    }),
    new PrismaInstrumentation(),
  ],
});

sdk.start();

process.once('SIGTERM', async () => {
  try {
    await sdk.shutdown();
  } catch (error) {
    console.error('Error shutting down OpenTelemetry', error);
  }
});

process.once('SIGINT', async () => {
  try {
    await sdk.shutdown();
  } catch (error) {
    console.error('Error shutting down OpenTelemetry', error);
  }
});
