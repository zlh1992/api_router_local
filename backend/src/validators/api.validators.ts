import { z } from 'zod';

// OpenAI Request Validator
export const openAIRequestSchema = z.object({
  model: z.string().min(1),
  messages: z.array(
    z.object({
      role: z.enum(['system', 'user', 'assistant']),
      content: z.string().min(1),
    })
  ).min(1),
  temperature: z.number().min(0).max(2).optional(),
  max_tokens: z.number().positive().optional(),
  top_p: z.number().min(0).max(1).optional(),
  stream: z.boolean().optional(),
  stop: z.union([z.string(), z.array(z.string())]).optional(),
});

// Anthropic Request Validator
export const anthropicRequestSchema = z.object({
  model: z.string().min(1),
  messages: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string().min(1),
    })
  ).min(1),
  max_tokens: z.number().positive(),
  system: z.string().optional(),
  temperature: z.number().min(0).max(1).optional(),
  top_p: z.number().min(0).max(1).optional(),
  stream: z.boolean().optional(),
  stop_sequences: z.array(z.string()).optional(),
});

// Provider Create Validator
export const providerCreateSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['google', 'zhipu', 'minimax', 'volcengine', 'anthropic', 'qwen', 'openai-compatible']),
  api_key: z.string().min(1),
  api_url: z.string().url().optional(),
  weight: z.number().int().positive().default(10),
  models: z.array(z.string()).default([]),
  rate_limit: z.number().int().positive().optional(),
});

// Provider Update Validator
export const providerUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  api_key: z.string().min(1).optional(),
  api_url: z.string().url().optional(),
  weight: z.number().int().positive().optional(),
  enabled: z.boolean().optional(),
  models: z.array(z.string()).optional(),
  rate_limit: z.number().int().positive().optional(),
});

// API Key Create Validator
export const apiKeyCreateSchema = z.object({
  name: z.string().min(1).max(100),
});

// Stats Query Validator
export const statsQuerySchema = z.object({
  start_date: z.string().datetime().optional(),
  end_date: z.string().datetime().optional(),
  provider_id: z.string().optional(),
  limit: z.coerce.number().int().positive().max(1000).default(100),
  offset: z.coerce.number().int().nonnegative().default(0),
});
