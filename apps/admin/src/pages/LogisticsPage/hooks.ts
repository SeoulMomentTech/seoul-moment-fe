import { useOrderActionMutation } from "@pages/OrderPage/hooks";
import { ORDER_QUERY_KEY } from "@pages/OrderPage/hooks/queryKeys";
import { useAppMutation } from "@shared/hooks/useAppMutation";
import { useAppQuery } from "@shared/hooks/useAppQuery";
import {
  type AdminParcelRegisterResult,
  createAdminParcelPrint,
  createAdminParcelRegistration,
  deleteAdminParcelRegistration,
  getAdminLogisticsParcelList,
  type GetAdminLogisticsParcelListParams,
  type PostAdminParcelRegisterRequest,
} from "@shared/services/logistics";

import { chunk, REGISTER_CHUNK_SIZE } from "./lib/parcel";

/** 박스는 주문에 딸려 있어 주문 드로어에서 상태를 바꾸면 이 목록도 함께 갱신되게 주문 키 아래에 둔다 */
export const logisticsQueryKeys = {
  parcelList: (params: GetAdminLogisticsParcelListParams) =>
    [...ORDER_QUERY_KEY, "logistics-parcel", params] as const,
};

export const useAdminLogisticsParcelListQuery = (
  params: GetAdminLogisticsParcelListParams,
) =>
  useAppQuery({
    queryKey: logisticsQueryKeys.parcelList(params),
    queryFn: () => getAdminLogisticsParcelList(params),
    placeholderData: (previous) => previous,
    toastOnError: true,
  });

export interface ParcelRegisterOutcome {
  results: AdminParcelRegisterResult[];
  /** 중간 묶음이 통째로 실패했으면 그 오류. 앞 묶음의 결과는 results 에 남는다 */
  error: unknown;
}

/**
 * ECPay 접수. 한 번에 20개까지라 나눠 차례로 보낸다. 일부 박스가 실패해도 200 이고,
 * 묶음 요청 자체가 실패하면 거기서 멈추되 앞 묶음의 결과는 돌려준다.
 */
export const useAdminParcelRegisterMutation = () =>
  useOrderActionMutation(
    async (
      parcels: PostAdminParcelRegisterRequest["parcels"],
    ): Promise<ParcelRegisterOutcome> => {
      const results: AdminParcelRegisterResult[] = [];
      for (const group of chunk(parcels, REGISTER_CHUNK_SIZE)) {
        try {
          const response = await createAdminParcelRegistration({
            parcels: group,
          });
          results.push(...response.data.list);
        } catch (error) {
          return { results, error };
        }
      }
      return { results, error: null };
    },
  );

/** 운송장 출력 form 받기. 상태를 바꾸지 않아 목록을 다시 부르지 않는다 */
export const useAdminParcelPrintMutation = () =>
  useAppMutation({ mutationFn: createAdminParcelPrint });

export const useAdminParcelRegistrationCancelMutation = () =>
  useOrderActionMutation(deleteAdminParcelRegistration);
