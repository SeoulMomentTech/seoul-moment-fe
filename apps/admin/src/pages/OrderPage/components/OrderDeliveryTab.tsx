import { CUSTOMS_STATUS_LABEL } from "@shared/constants/shipment";
import type { GetAdminOrderDetailResponse } from "@shared/services/order";
import { EMPTY_VALUE } from "@shared/utils/format";

import { Hint, Row, Section, StatusBadge } from "./OrderDetailParts";
import {
  CvsStoreSection,
  ParcelListSection,
  UnpackedItemsSection,
} from "./OrderParcelSection";
import { formatTaipeiDateTime } from "../lib/taipeiDate";

interface OrderDeliveryTabProps {
  detail: GetAdminOrderDetailResponse;
}

/**
 * 통관·배송 탭. 배송 상태는 상품을 담은 박스마다 바꾼다. 통관 상태는 국제배송 묶음에 있고
 * 박스 상태와 서로를 바꾸지 않는다.
 */
export function OrderDeliveryTab({ detail }: OrderDeliveryTabProps) {
  const { delivery } = detail;

  return (
    <div className="grid gap-5">
      {/* 배송 단계는 박스마다 바꾼다. 주문 단계는 가장 뒤처진 박스로 계산된다 */}
      <Section title="배송 단계">
        <div className="grid gap-2">
          <dl className="grid gap-1.5 text-sm">
            <Row label="주문 전체">
              {delivery.deliveryStageLabel} · {delivery.deliveryStep}/6
            </Row>
            {delivery.deliveredAt && (
              <Row label="수령 시각">
                {formatTaipeiDateTime(delivery.deliveredAt)}
              </Row>
            )}
          </dl>
          <Hint>
            가장 뒤처진 박스 기준입니다. 상품을 박스에 담은 뒤 박스마다 상태를
            바꿔 주세요.
          </Hint>
        </div>
      </Section>

      <UnpackedItemsSection
        detail={detail}
        key={`unpacked-${detail.order.parcels.length}`}
      />
      <ParcelListSection detail={detail} />
      <CvsStoreSection detail={detail} />

      <Section title="국제배송 묶음">
        {delivery.shipments.length === 0 ? (
          <Hint>
            아직 실린 묶음이 없습니다. 국제운송장·수입신고번호는 주문이 아니라
            통관·물류 묶음에 등록합니다.
          </Hint>
        ) : (
          <ul className="grid gap-2">
            {delivery.shipments.map((shipment) => (
              <li
                className="rounded-md border border-gray-200 px-3 py-2 text-sm"
                key={shipment.shipmentId}
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900">
                    묶음 #{shipment.shipmentId}
                  </span>
                  <StatusBadge className="bg-gray-100 text-gray-700">
                    통관 {CUSTOMS_STATUS_LABEL[shipment.customsStatus]}
                  </StatusBadge>
                </div>
                <dl className="mt-1.5 grid gap-1 text-xs">
                  <Row label="국제운송">
                    {[shipment.intlCarrier, shipment.intlTrackingNo]
                      .filter(Boolean)
                      .join(" · ") || EMPTY_VALUE}
                  </Row>
                  <Row label="수입신고번호">
                    {shipment.importDeclarationNo ?? EMPTY_VALUE}
                  </Row>
                  {shipment.clearedAt && (
                    <Row label="통관 완료">
                      {formatTaipeiDateTime(shipment.clearedAt)}
                    </Row>
                  )}
                </dl>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
