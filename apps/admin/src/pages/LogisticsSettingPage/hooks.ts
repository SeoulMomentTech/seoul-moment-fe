import { useAppMutation } from "@shared/hooks/useAppMutation";
import { useAppQuery } from "@shared/hooks/useAppQuery";
import {
  getAdminLogisticsSetting,
  updateAdminLogisticsSetting,
} from "@shared/services/logistics";

import { useQueryClient } from "@tanstack/react-query";

export const logisticsSettingQueryKey = [
  "admin",
  "logistics",
  "setting",
] as const;

export const useAdminLogisticsSettingQuery = () =>
  useAppQuery({
    queryKey: logisticsSettingQueryKey,
    queryFn: getAdminLogisticsSetting,
    toastOnError: true,
  });

/** PATCH 는 204 라 본문이 없다. 저장 뒤 설정을 다시 불러 화면을 서버 값에 맞춘다 */
export const useUpdateAdminLogisticsSettingMutation = () => {
  const queryClient = useQueryClient();

  return useAppMutation({
    mutationFn: updateAdminLogisticsSetting,
    toastOnError: "배송 접수 설정을 저장하지 못했습니다.",
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: logisticsSettingQueryKey }),
  });
};
