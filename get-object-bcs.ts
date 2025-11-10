import * as grpc from "@grpc/grpc-js";
import { GetObjectRequest, LedgerServiceClient } from "./src/gen/sui/rpc/v2/ledger_service";

/**
 * Equivalent to the Sui SDK getSuiObjectBcsBytes function
 * Returns the BCS bytes of the Move struct value (contents field)
 */
export async function getSuiObjectBcsBytes(id: string): Promise<Buffer> {
    const client = new LedgerServiceClient(
        'fullnode.mainnet.sui.io:443',
        grpc.credentials.createSsl(),
        {
            'grpc.keepalive_time_ms': 20000,
            'grpc.keepalive_permit_without_calls': 1,
        }
    );

    return new Promise((resolve, reject) => {
        // Warm the channel first
        client.getServiceInfo({}, (serviceErr) => {
            if (serviceErr) {
                reject(new Error(`Service connection failed: ${serviceErr.message}`));
                return;
            }

            const request = GetObjectRequest.fromPartial({
                objectId: id,
                readMask: ['contents', 'object_type'],
            });

            client.getObject(request, (err, res) => {
                if (err) {
                    reject(new Error(`gRPC error: ${err.message}`));
                    return;
                }

                const object = res.object;
                if (!object) {
                    reject(new Error(`Object ${id} not found`));
                    return;
                }

                // Check if this is a Move object (has object_type and contents)
                if (!object.objectType || !object.contents) {
                    reject(new Error(`Object ${id} is not a Move object or BCS data not available`));
                    return;
                }

                if (!object.contents.value) {
                    reject(new Error(`Object ${id} has no BCS contents`));
                    return;
                }

                resolve(object.contents.value);
            });
        });
    });
}

// CLI usage
if (require.main === module) {
    const objectId = process.argv[2];

    if (!objectId) {
        console.error('❌ Usage: bun run get-object-bcs.ts <object_id>');
        process.exit(1);
    }

    getSuiObjectBcsBytes(objectId)
        .then((bcsBytes) => {
            console.log(`🔍 Object: ${objectId}`);
            console.log(`📋 BCS Bytes: ${bcsBytes.toString('hex')}`);
            console.log(`📏 Byte Length: ${bcsBytes.length}`);
        })
        .catch((error) => {
            console.error('❌ Error:', error.message);
            process.exit(1);
        });
}