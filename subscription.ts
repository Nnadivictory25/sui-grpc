import * as grpc from "@grpc/grpc-js";
import { SubscribeCheckpointsRequest, SubscriptionServiceClient } from "./src/gen/sui/rpc/v2/subscription_service";
import { ExecutedTransaction } from "./src/gen/sui/rpc/v2/executed_transaction";

const credentials = grpc.credentials.createSsl();
const options = {
    'grpc.keepalive_time_ms': 20000,
    'grpc.keepalive_permit_without_calls': 1,
};

const client = new SubscriptionServiceClient(
    'fullnode.mainnet.sui.io:443',
    credentials,
    options
);

const request = SubscribeCheckpointsRequest.fromPartial({
    readMask: [
        'sequenceNumber',
        'transactions.digest',
        'transactions.events',
    ],
});

const setupStream = () => {
    const stream = client.subscribeCheckpoints(request);

    stream.on('data', (response) => {
        const checkpoint = response.checkpoint;
        const sequenceNumber = checkpoint?.sequenceNumber ?? 'unknown';
        const transactions = checkpoint?.transactions ?? [];

        console.log(`📦 Checkpoint ${sequenceNumber}`);

        transactions.forEach((tx: ExecutedTransaction) => {
            console.log(`  🔗 Transaction: ${tx.digest}`);

            const events = tx.events?.events ?? [];
            if (events.length > 0) {
                console.log(`    📝 Events: ${events.length}`);
                events.forEach((event, index) => {
                    console.log(`      ${index + 1}. Type: ${event.eventType ?? 'unknown'}`);
                });
            }
        });
    });

    stream.on('error', (error) => {
        console.error(`❌ Stream error: ${error.message}`);
        console.log('🔄 Reconnecting...');
        setTimeout(() => setupStream(), 5000);
    });

    stream.on('end', () => {
        console.log('✅ Stream ended');
    });

    return stream;
};

console.log('🚀 Starting checkpoint stream...');
setupStream();

process.on('SIGINT', () => {
    console.log('\n👋 Shutting down...');
    process.exit(0);
});
