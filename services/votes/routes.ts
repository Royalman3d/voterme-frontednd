import { z } from "zod";
import { api } from "../client";
import { parseNoContent } from "../response";
import { PollOptionResultSchema, VoteCheckSchema } from "../poll/types";
import {
  CastVoteSchema, VoteResponseSchema, VoterRollSchema, CreateVoterSchema,
  RegisterResponseSchema, type CastVote, type CreateVoter,
} from "./types";

export const votesApi = {
  vote: async (pollId: number, payload: CastVote) => {
    const body = CastVoteSchema.parse(payload);
    const { data } = await api.post<unknown>(`/polls/${pollId}/vote`, body);
    const result = VoteResponseSchema.parse(data);
    if (Boolean(body.idfx) !== (result.votes === null)) {
      throw new Error("Unexpected vote result visibility");
    }
    return result;
  },

  results: (pollId: number) =>
    api.get<unknown>(`/polls/${pollId}/vote`)
      .then((r) => PollOptionResultSchema.array().parse(r.data)),

  check: (pollId: number) =>
    api.get<unknown>(`/polls/${pollId}/check`)
      .then((r) => VoteCheckSchema.parse(r.data)),

  getPrivateRegistrar: (pollId: number) =>
    api.get<unknown>(`/polls/private/${pollId}/registrar`)
      .then((r) => VoterRollSchema.array().parse(r.data)),

  deletePrivateRegistrar: (pollId: number, identifiers: string[]) =>
    api.delete<unknown>(`/polls/private/${pollId}/registrar`, {
      data: z.array(z.string().trim().min(1)).min(1).parse(identifiers),
    }).then(parseNoContent),

  addPrivateRegistrar: (pollId: number, identifiers: CreateVoter[]) =>
    api.post<unknown>(`/polls/private/${pollId}/register`, CreateVoterSchema.array().min(1).parse(identifiers))
      .then((r) => RegisterResponseSchema.parse(r.data)),
};
