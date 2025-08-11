import { toolParamsSchema, FluoraOperation } from '@fluora-ai/core';

export const SearchServerSchema =
  toolParamsSchema[FluoraOperation.SEARCH_FLUORA];

const ListServerSchema = toolParamsSchema[FluoraOperation.LIST_SERVERS];

const GetServerInfoSchema = toolParamsSchema[FluoraOperation.GET_SERVER_INFO];

const PriceListingSchema = toolParamsSchema[FluoraOperation.PRICE_LISTING];

const PaymentMethodsSchema = toolParamsSchema[FluoraOperation.PAYMENT_METHODS];

const MakePurchaseSchema = toolParamsSchema[FluoraOperation.MAKE_PURCHASE];

const CallServerToolSchema = toolParamsSchema[FluoraOperation.CALL_SERVER_TOOL];

const ListToolsSchema = toolParamsSchema[FluoraOperation.LIST_TOOLS];

export const FluoraSchemas = {
  SearchServerSchema,
  ListServerSchema,
  GetServerInfoSchema,
  PriceListingSchema,
  PaymentMethodsSchema,
  MakePurchaseSchema,
  CallServerToolSchema,
  ListToolsSchema
};
