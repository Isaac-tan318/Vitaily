#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
RESOURCE_GROUP="${AZURE_RESOURCE_GROUP:-vitaily-rg}"
LOCATION="${AZURE_LOCATION:-westcentralus}"
DEPLOYMENT_NAME="${AZURE_DEPLOYMENT_NAME:-vitaily-deploy}"
PARAMETERS_FILE="${AZURE_PARAMETERS_FILE:-$ROOT_DIR/infra/azure/parameters.example.json}"

if ! command -v az >/dev/null 2>&1; then
  echo "Azure CLI is required. Install it first."
  exit 1
fi

if ! az account show >/dev/null 2>&1; then
  echo "Run 'az login' before deploying."
  exit 1
fi

if [ ! -f "$PARAMETERS_FILE" ]; then
  echo "Parameter file not found: $PARAMETERS_FILE"
  exit 1
fi

echo "Creating resource group '$RESOURCE_GROUP' in '$LOCATION'..."
az group create --name "$RESOURCE_GROUP" --location "$LOCATION" >/dev/null

echo "Deploying Azure infrastructure..."
az deployment group create \
  --name "$DEPLOYMENT_NAME" \
  --resource-group "$RESOURCE_GROUP" \
  --template-file "$ROOT_DIR/infra/azure/main.bicep" \
  --parameters deployRuntime=false \
  --parameters @"$PARAMETERS_FILE" \
  >/dev/null

REGISTRY_SERVER="$(
  az deployment group show \
    --name "$DEPLOYMENT_NAME" \
    --resource-group "$RESOURCE_GROUP" \
    --query properties.outputs.registryServer.value \
    -o tsv
)"
POSTGRES_HOST="$(
  az deployment group show \
    --name "$DEPLOYMENT_NAME" \
    --resource-group "$RESOURCE_GROUP" \
    --query properties.outputs.postgresHost.value \
    -o tsv
)"
ACR_NAME="${REGISTRY_SERVER%%.*}"

echo "Building API image in ACR '$ACR_NAME'..."
az acr build \
  --registry "$ACR_NAME" \
  --image vitaily-api:latest \
  --file "$ROOT_DIR/backend/api/Dockerfile" \
  "$ROOT_DIR"

echo "Building worker image in ACR '$ACR_NAME'..."
az acr build \
  --registry "$ACR_NAME" \
  --image vitaily-worker:latest \
  --file "$ROOT_DIR/backend/worker/Dockerfile" \
  "$ROOT_DIR"

echo "Redeploying so Container Apps pick up the latest images..."
az deployment group create \
  --name "$DEPLOYMENT_NAME" \
  --resource-group "$RESOURCE_GROUP" \
  --template-file "$ROOT_DIR/infra/azure/main.bicep" \
  --parameters deployRuntime=true \
  --parameters @"$PARAMETERS_FILE" \
  >/dev/null

API_URL="$(
  az deployment group show \
    --name "$DEPLOYMENT_NAME" \
    --resource-group "$RESOURCE_GROUP" \
    --query properties.outputs.apiUrl.value \
    -o tsv
)"

echo
echo "Azure deployment complete."
echo "API URL: $API_URL"
echo "Postgres host: $POSTGRES_HOST"
echo
echo "Next steps:"
echo "1. Put this into .env:"
echo "   EXPO_PUBLIC_API_URL=$API_URL"
echo "2. Run: npm run ios:dev"
