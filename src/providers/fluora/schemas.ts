import { toolParamsSchema, FluoraOperation } from '@fluora-ai/core';

// Utility function to extract individual schemas from the discriminated union
function extractSchemaForOperation(operation: FluoraOperation) {
  const schema = toolParamsSchema.options.find(
    (opt) => opt.shape.operation.value === operation
  );

  if (!schema) {
    throw new Error(`Schema not found for operation: ${operation}`);
  }

  return schema;
}

// Extract all schemas using the utility function
export const SearchServerSchema = extractSchemaForOperation(
  FluoraOperation.SEARCH_FLUORA
);
export const ListServerSchema = extractSchemaForOperation(
  FluoraOperation.LIST_SERVERS
);
export const GetServerInfoSchema = extractSchemaForOperation(
  FluoraOperation.GET_SERVER_INFO
);
export const PriceListingSchema = extractSchemaForOperation(
  FluoraOperation.PRICE_LISTING
);
export const PaymentMethodsSchema = extractSchemaForOperation(
  FluoraOperation.PAYMENT_METHODS
);
export const MakePurchaseSchema = extractSchemaForOperation(
  FluoraOperation.MAKE_PURCHASE
);
export const CallServerToolSchema = extractSchemaForOperation(
  FluoraOperation.CALL_SERVER_TOOL
);
export const ListToolsSchema = extractSchemaForOperation(
  FluoraOperation.LIST_TOOLS
);
