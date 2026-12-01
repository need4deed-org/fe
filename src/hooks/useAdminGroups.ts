import { apiPathGroup } from "@/config/constants";
import { useGetQuery } from "@/hooks/useGetQuery";
import { useMutationQuery } from "@/hooks/useMutationQuery";
import axios from "axios";
import { ApiGroupDeleteResponse, ApiGroupGet, ApiGroupPatch, ApiGroupPost } from "need4deed-sdk";

const adminGroupsQueryKey = ["admin-groups"];

export const useAdminGroups = (enabled = true) => {
  const {
    data: groups = [],
    isLoading,
    isError,
  } = useGetQuery<ApiGroupGet[]>({
    queryKey: adminGroupsQueryKey,
    apiPath: apiPathGroup,
    localeIndependent: true,
    enabled,
  });

  return { groups, isLoading, isError };
};

export const useCreateGroup = (onErrorCallback?: (error: unknown) => boolean | void) => {
  const { mutate: createGroup, isPending: isCreating } = useMutationQuery<ApiGroupPost, { data: ApiGroupGet }>({
    apiPath: apiPathGroup,
    method: "post",
    successMessage: "dashboard.admin.groups.created",
    queryKeyToInvalidate: adminGroupsQueryKey,
    onErrorCallback,
  });

  return { createGroup, isCreating };
};

type RenameGroupInput = { id: number; body: ApiGroupPatch };

export const useRenameGroup = () => {
  const { mutate: renameGroup, isPending: isRenaming } = useMutationQuery<RenameGroupInput, { data: ApiGroupGet }>({
    mutationFn: ({ id, body }) => axios.patch(`${apiPathGroup}/${id}`, body).then((res) => res.data),
    successMessage: "dashboard.admin.groups.renamed",
    queryKeyToInvalidate: adminGroupsQueryKey,
  });

  return { renameGroup, isRenaming };
};

export const useRemoveGroup = () => {
  const { mutate: removeGroup, isPending: isRemoving } = useMutationQuery<number, { data: ApiGroupDeleteResponse }>({
    mutationFn: (id) => axios.delete(`${apiPathGroup}/${id}`).then((res) => res.data),
    successMessage: "dashboard.admin.groups.removed",
    queryKeyToInvalidate: adminGroupsQueryKey,
  });

  return { removeGroup, isRemoving };
};
