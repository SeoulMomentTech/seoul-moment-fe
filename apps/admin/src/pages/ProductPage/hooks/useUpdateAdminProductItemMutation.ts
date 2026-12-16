import { useAppMutation } from "@shared/hooks/useAppMutation";
import {
  updateAdminProductItem,
  type AdminProductItemId,
  type UpdateAdminProductItemRequest,
} from "@shared/services/products";

import {
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { productQueryKeys } from "./queryKeys";

type UpdateAdminProductItemResponse = Awaited<
  ReturnType<typeof updateAdminProductItem>
>;

interface UpdateAdminProductItemParams {
  productItemId: AdminProductItemId;
  payload: UpdateAdminProductItemRequest;
}

type UpdateAdminProductItemOptions = Omit<
  UseMutationOptions<
    UpdateAdminProductItemResponse,
    unknown,
    UpdateAdminProductItemParams
  >,
  "mutationFn"
>;

export const useUpdateAdminProductItemMutation = (
  options?: UpdateAdminProductItemOptions,
) => {
  const queryClient = useQueryClient();

  return useAppMutation({
    mutationFn: ({ productItemId, payload }) =>
      updateAdminProductItem(productItemId, payload),
    ...options,
    onSuccess: async (data, variables, context, mutation) => {
      await queryClient.invalidateQueries({
        queryKey: productQueryKeys.all,
      });
      await queryClient.invalidateQueries({
        queryKey: productQueryKeys.detail(variables.productItemId),
        // 목록에서 저장하면 상세는 화면에 없다. 그대로 두면 수정 화면이 옛 값으로 폼을 채운다
        refetchType: "all",
      });
      await options?.onSuccess?.(data, variables, context, mutation);
    },
  });
};
