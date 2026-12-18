import { useState } from "react";

import { AlertTriangle, Search } from "lucide-react";

import { OrderConfirmDialog } from "@pages/OrderPage/components";
import { getOrderActionErrorMessage } from "@pages/OrderPage/lib/actionError";
import { AmountInput } from "@pages/ShippingPolicyPage/components/AmountInput";
import { CompactInput, CompactTextarea } from "@shared/components/compact-form";
import { PageSizeSelect } from "@shared/components/page-size-select";
import { Pagination } from "@shared/components/pagination";
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from "@shared/constants/page";
import { useDebounceValue } from "@shared/hooks/useDebounceValue";
import type {
  AdminOrderRequest,
  AdminOrderRequestStatus,
  AdminOrderRequestType,
} from "@shared/services/orderRequest";
import { formatCurrency } from "@shared/utils/format";
import { toast } from "sonner";

import { Label, cn } from "@seoul-moment/ui";

import {
  useAdminOrderRequestListQuery,
  useApproveAdminOrderRequestMutation,
  useCloseAdminOrderRequestMutation,
} from "../hooks";
import {
  type OrderRequestAction,
  OrderRequestTable,
} from "./OrderRequestTable";
import {
  getDefaultRefundAmount,
  ORDER_REQUEST_KIND_LABEL,
  ORDER_REQUEST_NOTE_MAX,
} from "../lib/orderRequest";

type StatusChip = AdminOrderRequestStatus | "ALL";
type TypeChip = AdminOrderRequestType | "ALL";

const STATUS_CHIPS: { value: StatusChip; label: string }[] = [
  { value: "REQUESTED", label: "확인 중" },
  { value: "APPROVED", label: "승인" },
  { value: "CLOSED", label: "종료" },
  { value: "ALL", label: "전체" },
];

const TYPE_CHIPS: { value: TypeChip; label: string }[] = [
  { value: "ALL", label: "취소·반품" },
  { value: "CANCEL", label: "취소" },
  { value: "RETURN", label: "반품" },
];

const SEARCH_DEBOUNCE_MS = 300;

interface PendingAction {
  request: AdminOrderRequest;
  action: OrderRequestAction;
}

interface ChipGroupProps<T extends string> {
  label: string;
  chips: { value: T; label: string }[];
  value: T;
  onChange(value: T): void;
}

function ChipGroup<T extends string>({
  label,
  chips,
  value,
  onChange,
}: ChipGroupProps<T>) {
  return (
    <div aria-label={label} className="flex flex-wrap gap-1.5" role="group">
      {chips.map((item) => (
        <button
          aria-pressed={value === item.value}
          className={cn(
            "duration-normal h-8 rounded-full border px-3 text-sm transition-colors",
            value === item.value
              ? "border-gray-900 bg-gray-900 font-medium text-white"
              : "border-gray-200 bg-white text-gray-600 hover:text-gray-900",
          )}
          key={item.value}
          onClick={() => onChange(item.value)}
          type="button"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

const getApproveSuccess = (request: AdminOrderRequest) => {
  switch (request.refundStatus) {
    case null:
      return { level: "success", message: "승인했습니다. 환불은 없습니다." };
    case "COMPLETED":
      return { level: "success", message: "승인하고 환불을 마쳤습니다." };
    case "FAILED":
      return {
        level: "warning",
        message:
          "승인은 됐지만 환불이 실패했습니다. 환불 내역 탭에서 다시 시도하거나 완료를 입력해주세요.",
      };
    default:
      return {
        level: "success",
        message:
          "승인했습니다. 환불은 자동 전송을 기다립니다 (ATM·편의점 결제는 송금 뒤 완료 입력).",
      };
  }
};

interface OrderRequestPanelProps {
  selectedOrderId: number | null;
  onOpenDetail(request: AdminOrderRequest): void;
}

/** 고객이 상품 단위로 낸 취소(CN)·반품(RF) 접수. 승인하면 바로 환불이 시작되고 되돌릴 수 없다 */
export function OrderRequestPanel({
  selectedOrderId,
  onOpenDetail,
}: OrderRequestPanelProps) {
  const [status, setStatus] = useState<StatusChip>("REQUESTED");
  const [type, setType] = useState<TypeChip>("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [amount, setAmount] = useState(NaN);
  const [note, setNote] = useState("");

  const debouncedSearch = useDebounceValue(search.trim(), SEARCH_DEBOUNCE_MS);

  const { data, isLoading, isFetching } = useAdminOrderRequestListQuery({
    page,
    count: pageSize,
    search: debouncedSearch || undefined,
    status: status === "ALL" ? undefined : status,
    type: type === "ALL" ? undefined : type,
  });
  const requests = data?.data.list ?? [];
  const totalItems = data?.data.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  const approveMutation = useApproveAdminOrderRequestMutation();
  const closeMutation = useCloseAdminOrderRequestMutation();

  const resetPage = () => setPage(DEFAULT_PAGE);

  const openAction = (
    request: AdminOrderRequest,
    action: OrderRequestAction,
  ) => {
    setPending({ request, action });
    setAmount(getDefaultRefundAmount(request) ?? NaN);
    setNote("");
  };

  const closeAction = () => setPending(null);

  const runAction = () => {
    if (!pending) return;
    const { requestId } = pending.request;
    const trimmedNote = note.trim();

    if (pending.action === "approve") {
      approveMutation.mutate(
        {
          requestId,
          payload: { refundAmount: amount, note: trimmedNote || undefined },
        },
        {
          onSuccess: (response) => {
            const { level, message } = getApproveSuccess(response.data);
            if (level === "warning") toast.warning(message);
            else toast.success(message);
            closeAction();
          },
          onError: (error) =>
            toast.error(
              getOrderActionErrorMessage(error, "승인하지 못했습니다.", {
                400: "환불 가능 금액을 넘었거나 입력값이 올바르지 않습니다.",
                409: "이미 처리한 접수이거나 진행 중인 환불이 있습니다.",
              }),
            ),
        },
      );
      return;
    }

    closeMutation.mutate(
      { requestId, payload: { note: trimmedNote } },
      {
        onSuccess: () => {
          toast.success("환불 없이 종료했습니다.");
          closeAction();
        },
        onError: (error) =>
          toast.error(
            getOrderActionErrorMessage(error, "종료하지 못했습니다.", {
              409: "이미 처리한 접수입니다.",
            }),
          ),
      },
    );
  };

  const target = pending?.request;
  const isApprove = pending?.action === "approve";
  const isAmountValid = Number.isInteger(amount) && amount >= 0;
  const breakdown = target?.estimatedRefund ?? target?.refund ?? null;

  return (
    <>
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-200 bg-gray-50 px-4 py-3">
          <ChipGroup
            chips={STATUS_CHIPS}
            label="처리 상태"
            onChange={(value) => {
              setStatus(value);
              resetPage();
            }}
            value={status}
          />
          <ChipGroup
            chips={TYPE_CHIPS}
            label="접수 종류"
            onChange={(value) => {
              setType(value);
              resetPage();
            }}
            value={type}
          />
          <div className="relative w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
            <CompactInput
              aria-label="접수 검색"
              className="pl-8"
              onChange={(event) => {
                setSearch(event.target.value);
                resetPage();
              }}
              placeholder="접수번호 · 주문번호 · 받는 분"
              value={search}
            />
          </div>
          <div className="ml-auto">
            <PageSizeSelect
              onChange={(size) => {
                setPageSize(size);
                resetPage();
              }}
              value={pageSize}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <OrderRequestTable
            hasActiveFilters={
              status !== "REQUESTED" || type !== "ALL" || !!debouncedSearch
            }
            isFetching={isFetching}
            isLoading={isLoading}
            onAction={openAction}
            onOpenDetail={onOpenDetail}
            requests={requests}
            selectedOrderId={selectedOrderId}
          />
        </div>

        <div className="border-t border-gray-200 p-4">
          <Pagination
            countOnPage={requests.length}
            disableNext={isFetching || page >= totalPages || totalItems === 0}
            disablePrev={isFetching || page <= 1}
            onNext={() => setPage(Math.min(page + 1, totalPages))}
            onPrev={() => setPage(Math.max(1, page - 1))}
            page={page}
            totalPages={totalPages}
          />
        </div>
      </div>

      <p className="mt-3 text-xs text-gray-500">
        승인은 super_admin 관리자만 할 수 있고 되돌릴 수 없습니다. LINE Pay ·
        카드 환불은 서버가 24시간 동안 자동으로 다시 보내니 그동안 밖에서
        환불하지 마세요. ATM · 편의점 결제는 송금한 뒤 환불 내역 탭에서 완료를
        입력합니다.
      </p>

      <OrderConfirmDialog
        confirmLabel={
          isApprove
            ? amount === 0
              ? "환불 없이 승인"
              : `${isAmountValid ? formatCurrency(amount) : ""} 환불하고 승인`
            : "환불 없이 종료"
        }
        description={
          target
            ? `${target.requestNumber} · ${ORDER_REQUEST_KIND_LABEL[target.kind]} · 주문 ${target.orderNumber}`
            : ""
        }
        destructive={isApprove}
        disabled={isApprove ? !isAmountValid : note.trim() === ""}
        isPending={approveMutation.isPending || closeMutation.isPending}
        onClose={closeAction}
        onConfirm={runAction}
        open={pending !== null}
        title={isApprove ? "승인과 환불" : "환불 없이 종료"}
      >
        {isApprove ? (
          <div className="grid gap-3">
            {breakdown && (
              <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 rounded-md bg-gray-50 px-3 py-2.5 text-sm">
                <dt className="text-gray-500">상품 금액</dt>
                <dd className="text-right tabular-nums">
                  {formatCurrency(breakdown.productAmount)}
                </dd>
                <dt className="text-gray-500">한국배송비</dt>
                <dd className="text-right tabular-nums">
                  {formatCurrency(breakdown.koreaShippingFee)}
                </dd>
                <dt className="text-gray-500">대만 국내 배송비</dt>
                <dd className="text-right tabular-nums">
                  {formatCurrency(breakdown.domesticShippingFee)}
                </dd>
                <dt className="font-medium text-gray-900">
                  {target?.estimatedRefund ? "다시 계산한 금액" : "안내한 금액"}
                </dt>
                <dd className="text-right font-medium tabular-nums">
                  {formatCurrency(breakdown.totalAmount)}
                </dd>
              </dl>
            )}
            <div className="grid gap-1.5">
              <Label className="text-xs text-gray-600" htmlFor="request-amount">
                환불 금액 (0 이면 환불 없이 수량만 확정)
              </Label>
              <AmountInput
                hasError={!isAmountValid}
                id="request-amount"
                onChange={setAmount}
                value={amount}
              />
              {!breakdown && (
                <p className="text-xs text-gray-500">
                  철회·반품은 물건을 확인한 뒤 금액을 정합니다.
                </p>
              )}
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs text-gray-600" htmlFor="request-note">
                메모 (고객에게 안 보임)
              </Label>
              <CompactTextarea
                id="request-note"
                maxLength={ORDER_REQUEST_NOTE_MAX}
                onChange={(event) => setNote(event.target.value)}
                value={note}
              />
            </div>
            <div className="flex gap-2 rounded-md bg-orange-50 px-3 py-2.5 text-sm text-orange-800">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <p>
                승인하면 바로 환불이 시작되고 되돌릴 수 없습니다. 이 환불은
                금액을 바꾸거나 지울 수 없습니다.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-1.5">
            <Label className="text-xs text-gray-600" htmlFor="request-close">
              종료 이유 (필수, 고객에게 안 보임)
            </Label>
            <CompactTextarea
              id="request-close"
              maxLength={ORDER_REQUEST_NOTE_MAX}
              onChange={(event) => setNote(event.target.value)}
              placeholder="고객이 거둠 (LINE 상담), 교환으로 처리 등"
              value={note}
            />
            <p className="text-xs text-gray-500">
              종료하면 접수 수량이 풀려 배송과 구매확정이 다시 진행되고, 고객은
              다시 신청할 수 있습니다.
            </p>
          </div>
        )}
      </OrderConfirmDialog>
    </>
  );
}
