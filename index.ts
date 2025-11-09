import * as grpc from "@grpc/grpc-js";
import { GetServiceInfoRequest, GetTransactionRequest, LedgerServiceClient } from "./src/gen/sui/rpc/v2/ledger_service";

const client = new LedgerServiceClient(
    'fullnode.mainnet.sui.io:443',
    grpc.credentials.createSsl(),
    {
        'grpc.keepalive_time_ms': 20000,
        'grpc.keepalive_permit_without_calls': 1,
    }
);

// Sample transaction digest in Base58 format
const base58Digest = '4QTwRTA6cu97V3iPJ863VQNVHBvTGUPUympMJfNgxd7d';

// Construct the request
const request = GetTransactionRequest.fromPartial({
    digest: base58Digest,
    readMask: ['events'],
});

// Warm the channel, then do one measured call
client.getServiceInfo(GetServiceInfoRequest.fromPartial({}), () => {
    const start = Date.now();
    client.getTransaction(request, (err, res) => {
        const end = Date.now();
        if (err) {
            console.error('❌ gRPC error:', err);
            return;
        }
        const events = res.transaction?.events?.events ?? [];
        console.log('🔎 Found events:', events.length);
        console.log(`⏱️ gRPC time: ${end - start}ms`);
    });
});