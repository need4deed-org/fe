import { apiPathPerson, apiPathUser, MAX_PAGE_LIMIT, USER_QUERY_KEY } from "@/config/constants";
import { useGetQuery } from "@/hooks/useGetQuery";
import { useMutationQuery } from "@/hooks/useMutationQuery";
import axios from "axios";
import {
  AdminAssignableRole,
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

export type AdminAccountActionInput = { userId: number; action: AdminAccountAction; role?: AdminAssignableRole };

const runAdminAccountAction = ({ userId, action, role }: AdminAccountActionInput) => {
  const path = `${apiPathUser}/${userId}`;
  switch (action) {
    case "role":
      return axios.patch(`${path}/role`, { role } satisfies Partial<ApiAdminUserRolePatch>);
    case "passwordReset":
      return axios.post(`${path}/password-reset`);
    case "deactivate":
      return axios.post(`${path}/deactivate`);
    case "reactivate":
      return axios.post(`${path}/reactivate`);
    case "delete":
      return axios.delete(path);
  }
};

export const useAdminAccountAction = () => {
  const { mutate: runAction, isPending } = useMutationQuery<AdminAccountActionInput, unknown>({
    mutationFn: (input) => runAdminAccountAction(input).then((res) => res.data),
    noToast: true,
    onErrorCallback: () => true,
    queryKeyToInvalidate: [accountsQueryKey, ["users"], USER_QUERY_KEY],
  });

  return { runAction, isPending };
};
