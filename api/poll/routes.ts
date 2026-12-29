import { api } from "../client";
import { parseNoContent } from "../response";
import {
  PollSchema, PollResultsSchema, PollListParamsSchema, PollFilterParamsSchema,
  PollPaginationSchema, PollCreateSchema, PollCreateResponseSchema, PollUpdateWireSchema, ApiPollStatusSchema,
  PrivatePollPasskeysSchema, unlockResponseSchema,
  type PollCreate, type PollListParams, type PollStatus, type PollUpdate, type PrivatePollPasskeys,
} from "./types";

export const pollsApi = {
  myPolls: (params: PollListParams = {}) =>
    api.get<unknown>("/polls/me", { params: PollListParamsSchema.parse({ limit: 20, offset: 0, ...params }) })
      .then((r) => PollResultsSchema.array().parse(r.data)),

  byCreator: (creatorId: string, params: PollListParams = {}) =>
    api.get<unknown>(`/polls/creator/${encodeURIComponent(creatorId)}`, { params: PollListParamsSchema.parse(params) })
      .then((r) => PollResultsSchema.array().parse(r.data)),

  list: (params: PollListParams = {}, signal?: AbortSignal) =>
    api.get<unknown>("/polls", { params: PollPaginationSchema.parse({ limit: 20, offset: 0, ...params }), signal })
      .then((r) => PollResultsSchema.array().parse(r.data)),

  get: (id: number, signal?: AbortSignal) =>
    api.get<unknown>(`/polls/${id}`, { signal }).then((r) => PollResultsSchema.parse(r.data)),

  getFiltered: (params: Record<string, unknown>) =>
    api.get<unknown>("/polls/filter", {
      params: PollFilterParamsSchema.parse(params),
      paramsSerializer: { indexes: null },
    }).then((r) => PollResultsSchema.array().parse(r.data)),

  getDefault: () =>
    api.get<unknown>("/polls/default").then((r) => PollResultsSchema.parse(r.data)),

  create: (body: PollCreate) =>
    api.post<unknown>("/polls", PollCreateSchema.parse(body))
      .then((r) => PollCreateResponseSchema.parse(r.data)),

  update: (id: number, body: PollUpdate) =>
    api.patch<unknown>(`/polls/${id}`, PollUpdateWireSchema.parse(body))
      .then((r) => PollSchema.parse(r.data)),

  remove: (id: number) =>
    api.delete<unknown>(`/polls/${id}`).then(parseNoContent),

  updateStatus: (id: number, status: PollStatus) =>
    api.patch<unknown>(`/polls/${id}`, { status: ApiPollStatusSchema.parse(status) })
      .then((r) => PollSchema.parse(r.data)),

  getPrivatePoll: (id: number, body: PrivatePollPasskeys) =>
    api.post<unknown>(`/polls/private/${id}/access`, PrivatePollPasskeysSchema.parse(body))
      .then((r) => unlockResponseSchema.parse(r.data)),
};
