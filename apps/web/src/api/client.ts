import { createAction } from '@reduxjs/toolkit';
import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
} from '@reduxjs/toolkit/query/react';
import {
  ERROR_MESSAGES,
  type AuthResponse,
  type DeleteAccountInput,
  type Installment,
  type Label,
  type LabelInput,
  type LoginInput,
  type MessageResponse,
  type SetPaymentsPaidInput,
  type SignupInput,
  type UpdateUserInput,
} from '@payflow/schemas';

import { API_ENDPOINTS } from '../constants/common';
import type { InstallmentFormValues } from '../types/installment';

// The web app's API client (spec 008): one definition per endpoint, typed
// with @payflow/schemas, with a cache that mutations keep up to date.

// Every failed request becomes { status, code }: the API's error code
// (e.g. PAYMENT_NOT_FOUND), or UNKNOWN when there is none (network error).
export interface ApiError {
  status: number | string;
  code: string;
}

// The API is on the web app's own address (/api: the Vercel rewrite, or the
// Vite proxy locally), so the browser sends the httpOnly login cookie by
// itself. Page code never sees the token (spec 009).
const rawBaseQuery = fetchBaseQuery({ baseUrl: '' });

// The auth slice logs out on this action. It is defined here, not in the
// slice, because the slice already imports this client.
export const sessionExpired = createAction('auth/sessionExpired');

// The API's 401 answers for a missing, expired or invalid login token, or a
// deleted user. Other 401s (a wrong password on login or delete account) do
// not end the session.
const SESSION_CODES: string[] = [
  ERROR_MESSAGES.AUTH.TOKEN_INVALID,
  ERROR_MESSAGES.AUTH.TOKEN_NOT_PROVIDED,
  ERROR_MESSAGES.AUTH.USER_NOT_FOUND,
];

type RawResult = Awaited<ReturnType<typeof rawBaseQuery>>;

const errorCode = (result: RawResult): string => {
  const data = result.error?.data as { message?: unknown } | undefined;
  return typeof data?.message === 'string'
    ? data.message
    : ERROR_MESSAGES.UNKNOWN;
};

const isSessionError = (result: RawResult): boolean =>
  result.error?.status === 401 && SESSION_CODES.includes(errorCode(result));

// One refresh at a time (spec 010): requests that fail together wait for the
// same refresh. The API rotates the refresh cookie, so a second refresh with
// the old one would look like a copied token.
let refreshing: Promise<boolean> | null = null;

const refreshLogin = (
  api: Parameters<typeof rawBaseQuery>[1],
  extraOptions: Parameters<typeof rawBaseQuery>[2]
): Promise<boolean> => {
  refreshing ??= Promise.resolve(
    rawBaseQuery(
      { url: API_ENDPOINTS.AUTH.REFRESH, method: 'POST' },
      api,
      extraOptions
    )
  )
    .then((result) => !result.error)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

const baseQuery: BaseQueryFn<string | FetchArgs, unknown, ApiError> = async (
  args,
  api,
  extraOptions
) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  // The access token lasts minutes (spec 010): on a session 401, get a new
  // one with the refresh cookie and try once more.
  if (isSessionError(result) && (await refreshLogin(api, extraOptions))) {
    result = await rawBaseQuery(args, api, extraOptions);
  }
  if (!result.error) return { data: result.data, meta: result.meta };

  const code = errorCode(result);
  if (isSessionError(result)) {
    api.dispatch(sessionExpired());
    api.dispatch(apiClient.util.resetApiState());
  }
  return { error: { status: result.error.status, code } };
};

// The body of an update: the form values plus the version the form loaded.
export interface UpdateInstallmentArgs {
  id: string;
  body: InstallmentFormValues;
  version: number;
}

export const apiClient = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Installment', 'Label'],
  endpoints: (build) => ({
    // Auth
    signup: build.mutation<AuthResponse, SignupInput>({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.SIGNUP,
        method: 'POST',
        body,
      }),
    }),
    login: build.mutation<AuthResponse, LoginInput>({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.LOGIN,
        method: 'POST',
        body,
      }),
    }),
    // Clears the login cookie, which page code can't (spec 009).
    logout: build.mutation<void, void>({
      query: () => ({ url: API_ENDPOINTS.AUTH.LOGOUT, method: 'POST' }),
    }),
    // Ends every login of the user, on every device (spec 010).
    logoutAll: build.mutation<void, void>({
      query: () => ({ url: API_ENDPOINTS.AUTH.LOGOUT_ALL, method: 'POST' }),
    }),
    // Both answers update the stored user in the auth slice.
    getMe: build.query<AuthResponse, void>({
      query: () => API_ENDPOINTS.AUTH.ME,
    }),
    updateMe: build.mutation<AuthResponse, UpdateUserInput>({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.ME,
        method: 'PATCH',
        body,
      }),
    }),
    deleteAccount: build.mutation<MessageResponse, DeleteAccountInput>({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.ME,
        method: 'DELETE',
        body,
      }),
    }),

    // Installments. The list and each installment are cached under the
    // Installment tag; mutations invalidate what they change.
    getInstallments: build.query<Installment[], void>({
      query: () => API_ENDPOINTS.INSTALLMENTS.ROOT,
      providesTags: (installments = []) => [
        { type: 'Installment', id: 'LIST' },
        ...installments.map(({ _id }) => ({
          type: 'Installment' as const,
          id: _id,
        })),
      ],
    }),
    getInstallment: build.query<Installment, string>({
      query: (id) => `${API_ENDPOINTS.INSTALLMENTS.ROOT}/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Installment', id }],
    }),
    createInstallment: build.mutation<Installment, InstallmentFormValues>({
      query: (body) => ({
        url: API_ENDPOINTS.INSTALLMENTS.ROOT,
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Installment', id: 'LIST' }],
    }),
    updateInstallment: build.mutation<Installment, UpdateInstallmentArgs>({
      query: ({ id, body, version }) => ({
        url: `${API_ENDPOINTS.INSTALLMENTS.ROOT}/${id}`,
        method: 'PUT',
        body: { ...body, version },
      }),
      // Only on success: a refetch after a failed save would reset the edit
      // form and lose what the user typed.
      invalidatesTags: (result, _error, { id }) =>
        result
          ? [
              { type: 'Installment', id },
              { type: 'Installment', id: 'LIST' },
            ]
          : [],
    }),
    deleteInstallment: build.mutation<MessageResponse, string>({
      query: (id) => ({
        url: `${API_ENDPOINTS.INSTALLMENTS.ROOT}/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Installment', id },
        { type: 'Installment', id: 'LIST' },
      ],
    }),
    setPaymentsPaid: build.mutation<Installment[], SetPaymentsPaidInput>({
      query: (body) => ({
        url: API_ENDPOINTS.INSTALLMENTS.PAYMENTS,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _error, { payments }) => [
        { type: 'Installment', id: 'LIST' },
        ...payments.map(({ installmentId }) => ({
          type: 'Installment' as const,
          id: installmentId,
        })),
      ],
    }),

    // Labels (spec 021). Creating or changing one doesn't touch the
    // installments: loading them again would reset an open edit form.
    getLabels: build.query<Label[], void>({
      query: () => API_ENDPOINTS.LABELS,
      providesTags: ['Label'],
    }),
    createLabel: build.mutation<Label, LabelInput>({
      query: (body) => ({ url: API_ENDPOINTS.LABELS, method: 'POST', body }),
      invalidatesTags: ['Label'],
      // In the list at once, so that it can be chosen before the list is
      // loaded again.
      onQueryStarted: async (_body, { dispatch, queryFulfilled }) => {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            apiClient.util.updateQueryData('getLabels', undefined, (labels) => {
              if (!labels.some(({ _id }) => _id === data._id)) {
                labels.push(data);
              }
            })
          );
        } catch {
          // The caller shows the error.
        }
      },
    }),
    updateLabel: build.mutation<Label, { id: string; body: LabelInput }>({
      query: ({ id, body }) => ({
        url: `${API_ENDPOINTS.LABELS}/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Label'],
    }),
    // The API also removes it from the installments.
    deleteLabel: build.mutation<MessageResponse, string>({
      query: (id) => ({
        url: `${API_ENDPOINTS.LABELS}/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Label', 'Installment'],
    }),
  }),
});

export const {
  useSignupMutation,
  useLoginMutation,
  useGetMeQuery,
  useUpdateMeMutation,
  useDeleteAccountMutation,
  useGetInstallmentsQuery,
  useGetInstallmentQuery,
  useCreateInstallmentMutation,
  useUpdateInstallmentMutation,
  useDeleteInstallmentMutation,
  useSetPaymentsPaidMutation,
  useGetLabelsQuery,
  useCreateLabelMutation,
  useUpdateLabelMutation,
  useDeleteLabelMutation,
} = apiClient;
