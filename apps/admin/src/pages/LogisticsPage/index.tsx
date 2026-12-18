import { useState } from "react";

import { Printer, Search } from "lucide-react";

import {
  OrderConfirmDialog,
  OrderDrawer,
  OrderPurchaseDialog,
} from "@pages/OrderPage/components";
import { DELIVERY_STAGES } from "@pages/OrderPage/constants";
import { getOrderActionErrorMessage } from "@pages/OrderPage/lib/actionError";
import { CompactButton, CompactInput } from "@shared/components/compact-form";
import { PageHeader } from "@shared/components/page-header";
import { PageSizeSelect } from "@shared/components/page-size-select";
import { Pagination } from "@shared/components/pagination";
import { LOGISTICS_CHANNEL_LABEL } from "@shared/constants/logistics";
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from "@shared/constants/page";
import { useDebounceValue } from "@shared/hooks/useDebounceValue";
import { useNow } from "@shared/hooks/useNow";
import type {
  AdminLogisticsChannel,
  AdminLogisticsParcel,
  AdminLogisticsParcelFilter,
  AdminParcelPrintForm,
  AdminParcelRegisterResult,
} from "@shared/services/logistics";
import type {
  AdminOrderDeliveryStage,
  AdminOrderId,
  AdminOrderListItem,
} from "@shared/services/order";
import { toast } from "sonner";

import { cn } from "@seoul-moment/ui";

import { ParcelTable } from "./components/ParcelTable";
import {
  useAdminLogisticsParcelListQuery,
  useAdminParcelPrintMutation,
  useAdminParcelRegisterMutation,
  useAdminParcelRegistrationCancelMutation,
} from "./hooks";
import {
  canCancelRegistration,
  canPrint,
  canRegister,
  PRINT_MAX,
  resolveChannel,
} from "./lib/parcel";

const TABS: {
  value: AdminLogisticsParcelFilter;
  label: string;
  empty: string;
}[] = [
  {
    value: "TO_REGISTER",
    label: "접수할 박스",
    empty: "접수할 박스가 없습니다",
  },
  {
    value: "REGISTERED",
    label: "출력할 박스",
    empty: "접수한 박스가 없습니다",
  },
  {
    value: "PROBLEM",
    label: "확인할 박스",
    empty: "사람이 손봐야 할 박스가 없습니다",
  },
];

const ALL_STAGES = "ALL";
const SEARCH_DEBOUNCE_MS = 300;
const COUNTDOWN_TICK_MS = 30_000;

/** 탭 숫자만 필요해 한 줄만 받는다 */
function useTabTotal(filter: AdminLogisticsParcelFilter) {
  const { data } = useAdminLogisticsParcelListQuery({
    filter,
    page: 1,
    count: 1,
  });
  return data?.data.total;
}

/** 탭 이름 옆 숫자. 훅을 탭마다 한 번씩 부르려고 컴포넌트로 뺐다 */
function TabTotal({ filter }: { filter: AdminLogisticsParcelFilter }) {
  const total = useTabTotal(filter);
  return total === undefined ? null : (
    <span className="ml-1.5 tabular-nums text-gray-500">{total}</span>
  );
}

/** 채널마다 오는 출력 form. 팝업 차단을 피하려고 한 줄마다 버튼을 따로 둔다 */
function PrintFormButton({ form }: { form: AdminParcelPrintForm }) {
  return (
    <form action={form.action} method="post" target="_blank">
      {Object.entries(form.fields).map(([name, value]) => (
        <input key={name} name={name} type="hidden" value={value} />
      ))}
      <CompactButton size="sm" type="submit" variant="outline">
        <Printer className="size-3.5" />
        {LOGISTICS_CHANNEL_LABEL[form.channel]} · {form.parcelIds.length}개 출력
        창 열기
      </CompactButton>
    </form>
  );
}

/**
 * 배송 접수. 여러 주문의 박스를 한 번에 ECPay 에 접수하고 운송장을 출력한다.
 * 접수만으로 배송 상태는 바뀌지 않는다 — 물건을 넘길 때 주문 상세에서 배송 시작을 누른다.
 */
export function LogisticsPage() {
  const [filter, setFilter] =
    useState<AdminLogisticsParcelFilter>("TO_REGISTER");
  const [stage, setStage] = useState<
    AdminOrderDeliveryStage | typeof ALL_STAGES
  >(ALL_STAGES);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [pickedChannels, setPickedChannels] = useState<
    Record<number, AdminLogisticsChannel>
  >({});
  const [results, setResults] = useState<
    Record<number, AdminParcelRegisterResult>
  >({});
  const [printMode, setPrintMode] = useState<1 | 2>(1);
  const [printForms, setPrintForms] = useState<AdminParcelPrintForm[]>([]);
  const [cancelTarget, setCancelTarget] = useState<AdminLogisticsParcel | null>(
    null,
  );
  const [detailOrderId, setDetailOrderId] = useState<AdminOrderId | null>(null);
  const [purchaseTarget, setPurchaseTarget] =
    useState<AdminOrderListItem | null>(null);

  const now = useNow(COUNTDOWN_TICK_MS);
  const debouncedSearch = useDebounceValue(search.trim(), SEARCH_DEBOUNCE_MS);

  const { data, isLoading, isFetching } = useAdminLogisticsParcelListQuery({
    filter,
    page,
    count: pageSize,
    search: debouncedSearch || undefined,
    deliveryStage: stage === ALL_STAGES ? undefined : stage,
  });
  const parcels = data?.data.list ?? [];
  const totalItems = data?.data.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  const registerMutation = useAdminParcelRegisterMutation();
  const printMutation = useAdminParcelPrintMutation();
  const cancelMutation = useAdminParcelRegistrationCancelMutation();

  const isSelectable = filter === "TO_REGISTER" ? canRegister : canPrint;
  const selectedParcels = parcels.filter(
    (parcel) => selectedIds.has(parcel.parcelId) && isSelectable(parcel),
  );

  /** 탭·페이지·검색이 바뀌면 고른 박스와 지난 결과를 비운다 */
  const resetView = () => {
    setPage(DEFAULT_PAGE);
    setSelectedIds(new Set());
    setResults({});
    setPrintForms([]);
  };

  const toggle = (parcel: AdminLogisticsParcel, checked: boolean) =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(parcel.parcelId);
      else next.delete(parcel.parcelId);
      return next;
    });

  const toggleAll = (checked: boolean) =>
    setSelectedIds(
      checked
        ? new Set(parcels.filter(isSelectable).map(({ parcelId }) => parcelId))
        : new Set(),
    );

  const register = () => {
    const payload = selectedParcels.flatMap((parcel) => {
      const channel = resolveChannel(parcel, pickedChannels[parcel.parcelId]);
      return channel
        ? [{ parcelId: parcel.parcelId, channel: channel.channel }]
        : [];
    });
    if (payload.length === 0) return;

    registerMutation.mutate(payload, {
      onSuccess: ({ results: list, error }) => {
        setResults(
          Object.fromEntries(list.map((result) => [result.parcelId, result])),
        );
        setSelectedIds(new Set());

        const succeeded = list.filter((result) => result.isSuccess).length;
        const unknown = list.filter(
          (result) => result.failure === "RESULT_UNKNOWN",
        ).length;
        const failed = list.length - succeeded - unknown;

        if (error) {
          toast.error(
            getOrderActionErrorMessage(
              error,
              `${list.length}개까지 처리하고 멈췄습니다. 남은 박스를 다시 접수해주세요.`,
            ),
          );
        } else if (failed > 0 || unknown > 0) {
          toast.warning(
            `${succeeded}개 접수 · ${failed}개 실패${unknown > 0 ? ` · ${unknown}개 확인 중 (3분 뒤 다시 접수)` : ""}`,
          );
        } else {
          toast.success(`${succeeded}개를 접수했습니다.`);
        }
      },
    });
  };

  const print = () => {
    const parcelIds = selectedParcels.map(({ parcelId }) => parcelId);
    if (parcelIds.length === 0) return;
    if (parcelIds.length > PRINT_MAX) {
      toast.error(`한 번에 ${PRINT_MAX}개까지 출력할 수 있습니다.`);
      return;
    }

    printMutation.mutate(
      { parcelIds, printMode },
      {
        onSuccess: (response) => setPrintForms(response.data.list),
        onError: (error) =>
          toast.error(
            getOrderActionErrorMessage(error, "운송장을 받지 못했습니다.", {
              409: "접수되지 않았거나 발송 금지인 박스가 있습니다. 목록을 다시 확인해주세요.",
            }),
          ),
      },
    );
  };

  const cancelRegistration = () => {
    if (!cancelTarget) return;
    cancelMutation.mutate(cancelTarget.parcelId, {
      onSuccess: () => {
        toast.success("접수를 취소했습니다.");
        setCancelTarget(null);
        setPrintForms([]);
      },
      onError: (error) =>
        toast.error(
          getOrderActionErrorMessage(error, "접수를 취소하지 못했습니다.", {
            404: "접수 기록이 없습니다.",
            409: "이미 운송사에 넘겼거나 접수 결과를 확인하는 중입니다.",
          }),
        ),
    });
  };

  const isUnimartC2C = cancelTarget?.registration?.channel === "UNIMARTC2C";

  return (
    <div className="p-8 pt-24">
      <PageHeader
        description="여러 주문의 박스를 한 번에 ECPay 에 접수하고 운송장을 출력합니다. 접수만으로 배송 상태는 바뀌지 않으니, 물건을 넘길 때 주문 상세에서 배송 시작을 눌러주세요."
        title="배송 접수"
      />

      <div
        aria-label="배송 접수 탭"
        className="mb-4 flex gap-1 border-b border-gray-200"
        role="tablist"
      >
        {TABS.map((tab) => (
          <button
            aria-selected={filter === tab.value}
            className={cn(
              "duration-normal -mb-px border-b-2 px-4 py-2 text-sm transition-colors",
              filter === tab.value
                ? "border-gray-900 font-medium text-gray-900"
                : "border-transparent text-gray-500 hover:text-gray-900",
            )}
            key={tab.value}
            onClick={() => {
              setFilter(tab.value);
              resetView();
            }}
            role="tab"
            type="button"
          >
            {tab.label}
            <TabTotal filter={tab.value} />
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-200 bg-gray-50 px-4 py-3">
          <div className="relative w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
            <CompactInput
              aria-label="박스 검색"
              className="pl-8"
              onChange={(event) => {
                setSearch(event.target.value);
                resetView();
              }}
              placeholder="주문번호 · 받는 분 · 운송장 번호"
              value={search}
            />
          </div>
          <select
            aria-label="배송 단계"
            className="h-8 rounded-md border border-gray-300 bg-white px-2 text-sm"
            onChange={(event) => {
              setStage(
                event.target.value as
                  | AdminOrderDeliveryStage
                  | typeof ALL_STAGES,
              );
              resetView();
            }}
            value={stage}
          >
            <option value={ALL_STAGES}>모든 배송 단계</option>
            {DELIVERY_STAGES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <div className="ml-auto flex items-center gap-2">
            {filter === "TO_REGISTER" && (
              <CompactButton
                disabled={
                  selectedParcels.length === 0 || registerMutation.isPending
                }
                onClick={register}
              >
                {registerMutation.isPending
                  ? "접수 중…"
                  : `선택한 ${selectedParcels.length}개 접수`}
              </CompactButton>
            )}
            {filter === "REGISTERED" && (
              <>
                <select
                  aria-label="출력 용지"
                  className="h-8 rounded-md border border-gray-300 bg-white px-2 text-sm"
                  onChange={(event) =>
                    setPrintMode(Number(event.target.value) as 1 | 2)
                  }
                  value={printMode}
                >
                  <option value={1}>A4</option>
                  <option value={2}>A6 감열 라벨</option>
                </select>
                <CompactButton
                  disabled={
                    selectedParcels.length === 0 || printMutation.isPending
                  }
                  onClick={print}
                >
                  {printMutation.isPending
                    ? "준비 중…"
                    : `선택한 ${selectedParcels.length}개 운송장 출력`}
                </CompactButton>
              </>
            )}
            <PageSizeSelect
              onChange={(size) => {
                setPageSize(size);
                resetView();
              }}
              value={pageSize}
            />
          </div>
        </div>

        {printForms.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 bg-blue-50 px-4 py-3">
            <p className="text-sm text-blue-900">
              방식마다 출력 창이 하나씩 열립니다.
            </p>
            {printForms.map((form) => (
              <PrintFormButton
                form={form}
                key={`${form.channel}-${form.parcelIds.join("-")}`}
              />
            ))}
            {printMode === 2 && (
              <p className="w-full text-xs text-blue-800">
                A6 라벨은 7-ELEVEN 매장 접수와 우체국만 따릅니다. 나머지는 A4로
                나옵니다.
              </p>
            )}
          </div>
        )}

        <div className="overflow-x-auto">
          <ParcelTable
            emptyMessage={TABS.find((tab) => tab.value === filter)?.empty ?? ""}
            isFetching={isFetching}
            isLoading={isLoading}
            isSelectable={filter === "PROBLEM" ? () => false : isSelectable}
            onOpenOrder={(parcel) => setDetailOrderId(parcel.orderId)}
            onPickChannel={
              filter === "TO_REGISTER"
                ? (parcel, channel) =>
                    setPickedChannels((prev) => ({
                      ...prev,
                      [parcel.parcelId]: channel,
                    }))
                : undefined
            }
            onToggle={toggle}
            onToggleAll={toggleAll}
            parcels={parcels}
            pickedChannels={pickedChannels}
            renderActions={(parcel) =>
              canCancelRegistration(parcel) && (
                <CompactButton
                  onClick={() => setCancelTarget(parcel)}
                  size="sm"
                  variant="outline"
                >
                  접수 취소
                </CompactButton>
              )
            }
            results={results}
            selectedIds={selectedIds}
          />
        </div>

        <div className="border-t border-gray-200 p-4">
          <Pagination
            countOnPage={parcels.length}
            disableNext={isFetching || page >= totalPages || totalItems === 0}
            disablePrev={isFetching || page <= 1}
            onNext={() => {
              setPage(Math.min(page + 1, totalPages));
              setSelectedIds(new Set());
            }}
            onPrev={() => {
              setPage(Math.max(1, page - 1));
              setSelectedIds(new Set());
            }}
            page={page}
            totalPages={totalPages}
          />
        </div>
      </div>

      <p className="mt-3 text-xs text-gray-500">
        한 번에 20개씩 나눠 차례로 접수합니다. “확인 중”은 실패가 아닙니다 — 3분
        뒤 같은 박스를 다시 접수하면 서버가 먼저 조회해 중복 접수를 막습니다.
        배송 상태는 ECPay 알림으로 저절로 바뀝니다.
      </p>

      <OrderConfirmDialog
        confirmLabel="접수 취소"
        description={
          cancelTarget
            ? `${cancelTarget.orderNumber} · ${cancelTarget.trackingNo ?? "운송장 없음"}`
            : ""
        }
        destructive
        isPending={cancelMutation.isPending}
        onClose={() => setCancelTarget(null)}
        onConfirm={cancelRegistration}
        open={cancelTarget !== null}
        title="ECPay 접수를 취소할까요?"
      >
        <p className="rounded-md bg-orange-50 px-3 py-2.5 text-sm text-orange-800">
          {isUnimartC2C
            ? "ECPay 에서도 접수가 취소됩니다. 이미 출력한 운송장은 버려 주세요."
            : "이 방식은 ECPay 취소 API 가 없어 우리 기록만 닫습니다. 이미 출력한 운송장은 꼭 버려 주세요."}
        </p>
      </OrderConfirmDialog>

      <OrderDrawer
        initialTab="delivery"
        now={now}
        onClose={() => setDetailOrderId(null)}
        onStartPurchase={setPurchaseTarget}
        orderId={detailOrderId}
      />

      <OrderPurchaseDialog
        onClose={() => setPurchaseTarget(null)}
        order={purchaseTarget}
      />
    </div>
  );
}
