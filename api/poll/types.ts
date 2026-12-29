import { z } from "zod";

// Shared primitives
export const PollIdSchema = z
  .number()
  .int()
  .positive()
  .max(Number.MAX_SAFE_INTEGER);
export const VoteCountSchema = z
  .number()
  .int()
  .nonnegative()
  .max(Number.MAX_SAFE_INTEGER);

export const PercentageSchema = z
  .union([z.number(), z.string().trim().min(1).transform(Number)])
  .pipe(z.number().min(0).max(100));

// "scheduled" is derived by the feed, not accepted by the database enum.
export const ApiPollStatusSchema = z.enum(["open", "closed", "archived", "draft"]);

export const PollPaginationSchema = z.object({
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().nonnegative().optional(),
});

export const PollListParamsSchema = PollPaginationSchema.extend({
  status: ApiPollStatusSchema.optional(),
});
export type PollListParams = z.infer<typeof PollListParamsSchema>;

export const PollStatusSchema = z.enum([
  "open",
  "scheduled",
  "closed",
  "archived",
  "draft",
]);
export type PollStatus = z.infer<typeof PollStatusSchema>;

// Poll options
export const CreatePollOptionSchema = z.object({
  label: z.string().min(1).max(500),
});
export type CreatePollOption = z.infer<typeof CreatePollOptionSchema>;

const BallotOptionSchema = CreatePollOptionSchema.extend({
  id: z.uuid(),
  position: z.number().int(),
});

export const PollOptionSchema = BallotOptionSchema.extend({
  poll_id: PollIdSchema,
  created_at: z.string(),
  option_rank: z.number().int().positive().nullish(),
  percentage: PercentageSchema.nullish()
    .transform((value) => value ?? undefined)
    .optional(),
  vote_count: VoteCountSchema.nullish()
    .transform((value) => value ?? undefined)
    .optional(),
  total_votes: VoteCountSchema.nullish(),
});
export type PollOption = z.infer<typeof PollOptionSchema>;

export const PollOptionResultSchema = PollOptionSchema.extend({
  vote_count: VoteCountSchema,
  percentage: PercentageSchema,
  option_rank: z.number().int().positive().nullable(),
});
export type PollOptionResult = z.infer<typeof PollOptionResultSchema>;

// Fields shared by reads and writes. Do not duplicate the entire poll shape.
const PollFieldsSchema = z.object({
  title: z.string().min(1).max(200),
  question: z.string().min(1).max(2000),
  category: z.string().min(1).max(100),
  context: z.string().max(5000).nullable(),
  tags: z.array(z.string()).nullable(),
  thumb_url: z.url().nullable(),
  anonymous: z.boolean(),
  private: z.boolean(),
  opens_at: z.string().nullable(),
  closes_at: z.string().nullable(),
  status: PollStatusSchema,
});

export const PollSchema = PollFieldsSchema.extend({
  id: PollIdSchema,
  creator_id: z.uuid(),
  created_at: z.string(),
  context: z
    .string()
    .nullish()
    .transform((value) => value ?? ""),
  options: z.array(PollOptionSchema),
  total_votes: VoteCountSchema.nullish(),
  results_visible: z.boolean().optional(),
});
export type Poll = z.infer<typeof PollSchema>;

// Creation alone returns freshly generated private invitation codes.
export const PollCreateResponseSchema = PollSchema.extend({
  generated_codes: z.record(z.string(), z.string()),
});
export type PollCreateResponse = z.infer<typeof PollCreateResponseSchema>;

export const PollResultsSchema = PollSchema.extend({
  options: z.array(PollOptionResultSchema),
  total_votes: VoteCountSchema,
});
export type PollResults = z.infer<typeof PollResultsSchema>;

export const PollCreateSchema = PollFieldsSchema.partial({
  context: true,
  tags: true,
  thumb_url: true,
  anonymous: true,
  private: true,
  opens_at: true,
  closes_at: true,
  status: true,
}).extend({
  options: z.array(CreatePollOptionSchema).min(2),
  status: ApiPollStatusSchema.optional(),
  extension: z.array(z.object({
    identifier: z.string().trim().min(1),
    code: z.string().nullish(),
  })).nullish(),
});
export type PollCreate = z.infer<typeof PollCreateSchema>;

// PATCH only accepts the fields present in backend PollUpdate.
export const PollUpdateWireSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  question: z.string().min(1).max(2000).optional(),
  category: z.string().min(1).max(100).optional(),
  context: z.string().max(5000).nullish(),
  tags: z.array(z.string()).nullish(),
  thumb_url: z.url().nullish(),
  anonymous: z.boolean().optional(),
  opens_at: z.string().nullish(),
  closes_at: z.string().nullish(),
  status: ApiPollStatusSchema.optional(),
});

// Keep the existing form-facing options field for compatibility. The wire
// schema explicitly omits it because the supplied PATCH route cannot edit options.
export const PollUpdatePSchema = PollUpdateWireSchema.extend({
  title: PollUpdateWireSchema.shape.title.nullable(),
  question: PollUpdateWireSchema.shape.question.nullable(),
  category: PollUpdateWireSchema.shape.category.nullable(),
  anonymous: PollUpdateWireSchema.shape.anonymous.nullable(),
  status: PollUpdateWireSchema.shape.status.nullable(),
  options: z.array(CreatePollOptionSchema).nullish(),
});
export type PollUpdateP = z.infer<typeof PollUpdatePSchema>;
export const PollUpdateSchema = PollUpdatePSchema.partial();
export type PollUpdate = z.infer<typeof PollUpdateSchema>;

export const PollFilterParamsSchema = PollListParamsSchema.extend({
  creator_id: z.string().min(1).optional(),
  category: z.string().max(100).optional(),
  tags: z.array(z.string()).optional(),
  q: z.string().max(100).optional(),
  is_private: z.boolean().optional(),
  anonymous: z.boolean().optional(),
  opens_after: z.string().optional(),
  opens_before: z.string().optional(),
  order_by: z.enum(["created_at", "opens_at", "closes_at", "title"]).optional(),
  order_desc: z.boolean().optional(),
});

// Private ballot: deliberately omit owner metadata and result records.
export const PrivatePollPasskeysSchema = z.object({
  identifier: z.string().trim().min(1),
  code: z.string().min(1),
});
export type PrivatePollPasskeys = z.infer<typeof PrivatePollPasskeysSchema>;

export const privateBallotSchema = PollSchema.pick({
  id: true,
  title: true,
  question: true,
  anonymous: true,
  status: true,
}).extend({
  private: z.literal(true),
  context: z.string().nullish(),
  opens_at: z.string().nullish(),
  closes_at: z.string().nullish(),
  options: z.array(BallotOptionSchema),
});
export type PrivateBallot = z.infer<typeof privateBallotSchema>;

export const unlockResponseSchema = z.object({
  message: z.string(),
  poll: privateBallotSchema,
});

// Vote results and the canonical vote-check contract.
export const OptionResultSchema = z.object({
  id: z.string().min(1),
  vote_count: VoteCountSchema,
  total_votes: VoteCountSchema.nullable(),
  percentage: PercentageSchema.nullable(),
});
export type OptionResult = z.infer<typeof OptionResultSchema>;

// The API returns null for no prior vote, or an array of option results.
// No boolean, single-object, or undefined response shapes are accepted.
export const VoteCheckSchema = z.array(PollOptionResultSchema).nullable();
export type VoteCheck = z.infer<typeof VoteCheckSchema>;

// Compatibility type for UI that used to inspect these optional flags.
// Current RPCs do not identify the selected option.
export type CheckedOption = PollOptionResult & {
  voted_by_me?: boolean | null;
  is_user_vote?: boolean | null;
  user_voted?: boolean | null;
};
