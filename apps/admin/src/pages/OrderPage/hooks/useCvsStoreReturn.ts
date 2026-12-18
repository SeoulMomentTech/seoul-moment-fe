import { useEffect, useRef } from "react";

import type { AdminOrderId } from "@shared/services/order";
import { toast } from "sonner";

import { getOrderActionErrorMessage } from "../lib/actionError";
import { CVS_RETURN_ORDER_PARAM, CVS_STORE_TOKEN_PARAM } from "../lib/parcel";

import { useAdminOrderCvsStoreMutation } from ".";

/**
 * 전자지도에서 돌아오면 주소에 붙은 토큰으로 매장을 바꾸고 그 주문을 연다.
 * 결과는 박스마다 온다. 새로고침해도 다시 보내지 않게 주소에서 토큰을 지운다.
 */
export const useCvsStoreReturn = (
  onOpenOrder: (orderId: AdminOrderId) => void,
) => {
  const { mutate } = useAdminOrderCvsStoreMutation();
  // StrictMode 의 두 번째 실행에서 같은 토큰을 다시 보내지 않는다
  const handled = useRef(false);
  const openOrder = useRef(onOpenOrder);
  openOrder.current = onOpenOrder;

  useEffect(() => {
    if (handled.current) return;
    const url = new URL(window.location.href);
    const orderId = Number(url.searchParams.get(CVS_RETURN_ORDER_PARAM));
    const cvsStoreToken = url.searchParams.get(CVS_STORE_TOKEN_PARAM);
    if (!orderId || !cvsStoreToken) return;

    handled.current = true;
    url.searchParams.delete(CVS_RETURN_ORDER_PARAM);
    url.searchParams.delete(CVS_STORE_TOKEN_PARAM);
    window.history.replaceState(window.history.state, "", url);

    const id = orderId as AdminOrderId;
    openOrder.current(id);
    mutate(
      { orderId: id, payload: { cvsStoreToken } },
      {
        onSuccess: (response) => {
          const failed = response.data.list.filter(
            (result) => !result.isSuccess,
          );
          if (failed.length === 0) {
            toast.success("수령 매장을 바꿨습니다.");
            return;
          }
          toast.warning(
            `매장은 바꿨지만 박스 ${failed.length}개는 ECPay 변경이 실패했습니다. 출고 전이면 배송 접수에서 접수를 취소하고 다시 접수해 주세요.`,
          );
        },
        onError: (error) =>
          toast.error(
            getOrderActionErrorMessage(
              error,
              "수령 매장을 바꾸지 못했습니다.",
              {
                404: "매장 선택이 만료됐습니다 (1시간). 다시 골라 주세요.",
                409: "같은 편의점 브랜드의 매장만 고를 수 있습니다.",
              },
            ),
          ),
      },
    );
  }, [mutate]);
};
