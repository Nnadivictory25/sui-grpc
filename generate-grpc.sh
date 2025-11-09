#!/bin/bash

# Directory for generated files
OUT_DIR="./src/gen"
mkdir -p "$OUT_DIR"

# Path to protoc plugin
PROTOC_GEN_TS_PROTO="./node_modules/.bin/protoc-gen-ts_proto"

# Path to protoc
PROTOC="./node_modules/.bin/grpc_tools_node_protoc"

# Find all .proto files and generate TS code
$PROTOC \
  --plugin="protoc-gen-ts_proto=${PROTOC_GEN_TS_PROTO}" \
  --ts_proto_out="${OUT_DIR}" \
  --ts_proto_opt=outputServices=grpc-js,env=node,forceLong=string,useExactTypes=false,useDate=false,esModuleInterop=true \
  --proto_path="./protos" \
  --proto_path="./node_modules/google-proto-files" \
  $(find ./protos -name "*.proto")

echo "✅ gRPC TypeScript types generated in ${OUT_DIR}"
