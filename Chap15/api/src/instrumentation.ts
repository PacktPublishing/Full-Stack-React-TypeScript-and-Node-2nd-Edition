// OpenTelemetry tracing bootstrap. Loaded via `node --import ./instrumentation`
// (or tsx in development) BEFORE the application so auto-instrumentation can
// patch libraries as they are required. Traces only; no metrics are exported.
import { NodeSDK } from "@opentelemetry/sdk-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import {
  ParentBasedSampler,
  TraceIdRatioBasedSampler,
} from "@opentelemetry/sdk-trace-node";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { PrismaInstrumentation } from "@prisma/instrumentation";
import type { IncomingMessage } from "node:http";

// Exports spans to an OTLP/HTTP collector. The endpoint is configurable via
// OTEL_EXPORTER_OTLP_ENDPOINT (the exporter appends /v1/traces).
const traceExporter = new OTLPTraceExporter();

// Sample 10% of root traces, but always respect an upstream sampling decision
// so a trace is either fully captured or fully dropped end to end.
const sampler = new ParentBasedSampler({
  root: new TraceIdRatioBasedSampler(0.1),
});

const sdk = new NodeSDK({
  serviceName: process.env.OTEL_SERVICE_NAME ?? "api",
  traceExporter,
  sampler,
  instrumentations: [
    getNodeAutoInstrumentations({
      // The fs instrumentation is extremely noisy and rarely useful.
      "@opentelemetry/instrumentation-fs": { enabled: false },
      // Do not create spans for the health/readiness probes; they would
      // otherwise flood the trace backend with uninteresting requests.
      "@opentelemetry/instrumentation-http": {
        ignoreIncomingRequestHook: (req: IncomingMessage) => {
          const url = req.url ?? "";
          return url.startsWith("/healthz") || url.startsWith("/readyz");
        },
      },
    }),
    new PrismaInstrumentation(),
  ],
});

sdk.start();

// Flush spans on shutdown so nothing is lost when the process exits.
const shutdown = (): void => {
  sdk
    .shutdown()
    .catch((err) => console.error("Error shutting down OpenTelemetry SDK", err));
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
