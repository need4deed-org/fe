import { apiPathPerson, apiPathUser, MAX_PAGE_LIMIT, USER_QUERY_KEY } from "@/config/constants";
import { useGetQuery } from "@/hooks/useGetQuery";
import { useMutationQuery } from "@/hooks/useMutationQuery";
import axios from "axios";
import {
  AdminAssignableRole,
  ApiAdminUserActionResponse,
  ApiAdminUserRolePatch,
  ApiPersonGet,
  ApiPersonPatch,
  ApiUserGet,
  SortOrder,
  UserRole,
} from "need4deed-sdk";
import { AdminAccountAction } from "@/utils/admin-account";

const accountsQueryKey = ["admin-accounts"];

export const useAdminAccounts = (role: UserRole, search: string) => {
  const {
    data: accounts = [],
    count,
    isLoading,
    isError,
    isPlaceholderData,
  } = useGetQuery<ApiUserGet[]>({
    queryKey: [...accountsQueryKey, role, search],
    apiPath: apiPathUser,
    params: {
      role,
      sortOrder: SortOrder.NewToOld,
      limit: MAX_PAGE_LIMIT,
      ...(search ? { search } : {}),
    },
    keepPreviousData: true,
  });

  return {
    accounts,
    isLoading,
    isError,
    isStale: isPlaceholderData,
    isTruncated: !isPlaceholderData && count > accounts.length,
  };
};

export const useAccountPerson = (personId: number) => {
  const { data, isLoading, isError } = useGetQuery<ApiPersonGet[]>({
    queryKey: ["person", String(personId)],
    apiPath: `${apiPathPerson}${personId}`,
  });

  return { person: data?.[0], isLoading, isError };
};

type RenameInput = { personId: number; name: Pick<ApiPersonPatch, "firstName" | "lastName"> };

export const useRenameAccount = () => {
  const { mutate: renameAccount, isPending: isRenaming } = useMutationQuery<RenameInput, unknown>({
    mutationFn: ({ personId, name }) => axios.patch(`${apiPathPerson}${personId}`, name).then((res) => res.data),
    successMessage: "dashboard.admin.accounts.renamed",
    queryKeyToInvalidate: [accountsQueryKey, ["person"], ["users"], USER_QUERY_KEY],
  });

  return { renameAccount, isRenaming };
};

type AdminAccountActionReply = { message: string; data?: ApiAdminUserActionResponse };

export type AdminAccountActionInput =
  | { userId: number; action: "role"; role: AdminAssignableRole }
  | { userId: number; action: Exclude<AdminAccountAction, "role"> };

const runAdminAccountAction = (input: AdminAccountActionInput) => {
  const path = `${apiPathUser}/${input.userId}`;
  switch (input.action) {
    case "role":
      return axios.patch<AdminAccountActionReply>(`${path}/role`, {
        role: input.role,
      } satisfies ApiAdminUserRolePatch);
    case "passwordReset":
      return axios.post<AdminAccountActionReply>(`${path}/password-reset`);
    case "deactivate":
      return axios.post<AdminAccountActionReply>(`${path}/deactivate`);
    case "reactivate":
      return axios.post<AdminAccountActionReply>(`${path}/reactivate`);
    case "delete":
      return axios.delete<AdminAccountActionReply>(path);
  }
};

export const useAdminAccountAction = () => {
  const { mutate: runAction, isPending } = useMutationQuery<AdminAccountActionInput, AdminAccountActionReply>({
    mutationFn: (input) => runAdminAccountAction(input).then((res) => res.data),
    noToast: true,
    onErrorCallback: () => true,
    queryKeyToInvalidate: [accountsQueryKey, ["users"], USER_QUERY_KEY],
  });

  return { runAction, isPending };
};
