import { z } from "zod";
import { PollOptionResultSchema, PollIdSchema } from "../poll/types";

export const RollStatusSchema = z.enum(["active", "voted", "pending", "blocked"]);
export type RollStatus = z.infer<typeof RollStatusSchema>;

export const VoterRollSchema = z.object({
  voted: z.boolean(),
  added_at: z.string(),
  identifier: z.string(),
  status: RollStatusSchema.nullish().transform((value) => value ?? undefined),
  voted_at: z.string().nullish(),
});
export type VoterRoll = z.infer<typeof VoterRollSchema>;

export const CreateVoterSchema = z.object({
  identifier: z.string().trim().min(1),
  code: z.string().refine((value) => value.trim().length > 0).optional(),
});
export type CreateVoter = z.infer<typeof CreateVoterSchema>;

export const RegisterResponseSchema = z.object({
  voters: z.array(VoterRollSchema),
  generated_codes: z.record(z.string(), z.string()),
});
export type RegisterResponse = z.infer<typeof RegisterResponseSchema>;

export const CastVoteSchema = z.object({
  option_id: z.uuid(),
  idfx: z.string().trim().min(1).nullish(),
  code: z.string().min(1).nullish(),
}).refine((value) => Boolean(value.idfx) === Boolean(value.code), {
  message: "Identifier and code are required together.",
});
export type CastVote = z.input<typeof CastVoteSchema>;

export const VoteReceiptSchema = z.object({
  id: PollIdSchema,
  created_at: z.string(),
});
export type VoteReceipt = z.infer<typeof VoteReceiptSchema>;

export const VoteResponseSchema = z.object({
  message: z.string(),
  vote: VoteReceiptSchema,
  votes: z.array(PollOptionResultSchema).nullable(),
});
export type VoteResponse = z.infer<typeof VoteResponseSchema>;
