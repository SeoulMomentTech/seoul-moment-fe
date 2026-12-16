import { useState } from "react";

import { AlertTriangle } from "lucide-react";

import { zodResolver } from "@hookform/resolvers/zod";
import { PageHeader } from "@shared/components/page-header";
import type { AdminShippingPolicy } from "@shared/services/shipping";
import { formatCurrency } from "@shared/utils/format";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
  Skeleton,
} from "@seoul-moment/ui";

import { AmountInput } from "./components/AmountInput";
import { PolicySwitch } from "./components/PolicySwitch";
import { PostFeeTable } from "./components/PostFeeTable";
import {
  useAdminShippingPolicyQuery,
  useUpdateAdminShippingPolicyMutation,
} from "./hooks";
import { buildPolicyPatch, type EditablePolicy } from "./lib/policyPatch";

/** 서버가 계산하는 구간 할인. 화면 설명에만 쓴다 (NT$4,000 이상 구간별 하나) */
const DISCOUNT_TIERS = [120, 250, 450, 700];
const DISCOUNT_START = 4000;

const amountSchema = z
  .number({ message: "금액을 입력해주세요" })
  .int("정수로 입력해주세요")
  .min(0, "0 이상이어야 합니다");

const policySchema = z.object({
  freeShippingThreshold: amountSchema,
  internationalDiscountEnabled: z.boolean(),
  boxFeeEnabled: z.boolean(),
  freeShippingEnabled: z.boolean(),
  postFees: z.array(
    z.object({
      maxWeightKg: z.number(),
      sameZone: amountSchema,
      mainIsland: amountSchema,
      remoteIsland: amountSchema,
    }),
  ),
});

/** 켜는 순간 고객 금액이 바뀌는 스위치. 저장 전에 한 번 더 확인받는다 */
const CONFIRM_SWITCHES = [
  {
    key: "boxFeeEnabled",
    title: "박스 단위 새 요금",
    effect: "켜는 즉시 고객 배송비가 새 요금으로 바뀝니다.",
    warning:
      "출고처 · 무게 · 크기가 빈 상품은 주문할 수 없게 됩니다. 판매 중인 모든 상품에 입력했는지 확인한 뒤에 켜주세요.",
  },
  {
    key: "internationalDiscountEnabled",
    title: "국제배송비 지원 할인",
    effect: "켜는 즉시 장바구니·주문서 금액에 할인이 반영됩니다.",
    warning:
      "LINE Pay 결제와 전자발표에 할인이 음수 줄로 나갑니다. DEV sandbox 에서 결제 1건·발표 1건을 확인한 뒤에 켜주세요.",
  },
] as const;

const getFreeShippingDescription = ({
  boxFeeEnabled,
  freeShippingEnabled,
}: EditablePolicy) => {
  if (!boxFeeEnabled) {
    return "새 요금에서만 쓰는 설정입니다. 새 요금이 꺼져 있으면 이 스위치와 상관없이 기준 금액으로 무료배송합니다.";
  }
  return freeShippingEnabled
    ? "기준 금액 이상이면 대만 국내 배송비만 0이 됩니다. 한국배송비는 그대로 받습니다."
    : "꺼져 있으면 기준 금액이 있어도 무료배송하지 않습니다.";
};

export function ShippingPolicyPage() {
  const { data, isLoading } = useAdminShippingPolicyQuery();
  const policy = data?.data;

  return (
    <div className="p-8 pt-24">
      <PageHeader
        description="새 요금과 무료배송, 국제배송비 지원 할인을 설정합니다. 이미 만든 주문은 바뀌지 않습니다."
        title="배송비 정책"
      />

      {isLoading || !policy ? (
        <div className="max-w-2xl space-y-3 rounded-lg border border-gray-200 bg-white p-6">
          <Skeleton className="h-5 w-40" rounded />
          <Skeleton className="h-9 w-full" rounded />
          <Skeleton className="h-16 w-full" rounded />
        </div>
      ) : (
        // 저장 뒤 서버 값이 바뀌면 폼을 새 값으로 다시 시작한다
        <PolicyForm
          key={JSON.stringify(toEditablePolicy(policy))}
          policy={policy}
        />
      )}
    </div>
  );
}

const toEditablePolicy = (policy: AdminShippingPolicy): EditablePolicy => ({
  freeShippingThreshold: policy.freeShippingThreshold,
  internationalDiscountEnabled: policy.internationalDiscountEnabled,
  boxFeeEnabled: policy.boxFeeEnabled,
  freeShippingEnabled: policy.freeShippingEnabled,
  postFees: policy.postFees,
});

function PolicyForm({ policy }: { policy: AdminShippingPolicy }) {
  const saved = toEditablePolicy(policy);

  const {
    control,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm<EditablePolicy>({
    resolver: zodResolver(policySchema),
    mode: "onChange",
    defaultValues: saved,
  });

  const [pendingValues, setPendingValues] = useState<EditablePolicy | null>(
    null,
  );
  // 닫히는 동안 제목·경고가 비지 않게 pendingValues 는 남겨 두고 열림만 따로 관리한다
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { mutate, isPending } = useUpdateAdminShippingPolicyMutation();

  const values = watch();
  const isDirty = Object.keys(buildPolicyPatch(saved, values)).length > 0;
  const switchesToConfirm = CONFIRM_SWITCHES.filter(
    ({ key }) => pendingValues?.[key] && !saved[key],
  );

  const save = (next: EditablePolicy) => {
    mutate(buildPolicyPatch(saved, next), {
      onSuccess: () => {
        toast.success("배송비 정책을 저장했습니다.");
        setIsConfirmOpen(false);
      },
      onError: () => setIsConfirmOpen(false),
    });
  };

  const onSubmit = (next: EditablePolicy) => {
    if (CONFIRM_SWITCHES.some(({ key }) => next[key] && !saved[key])) {
      setPendingValues(next);
      setIsConfirmOpen(true);
      return;
    }
    save(next);
  };

  return (
    <form className="max-w-2xl space-y-6" onSubmit={handleSubmit(onSubmit)}>
      {/* 새 요금을 쓰는 동안에는 아래 세 값이 쓰이지 않는다 */}
      {!policy.boxFeeEnabled && (
        <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-900">현재 배송비</h2>
          <dl className="mt-3 grid grid-cols-3 gap-4 text-sm">
            <div>
              <dt className="text-xs text-gray-500">본섬 배송비</dt>
              <dd className="mt-1 tabular-nums">
                {formatCurrency(policy.baseFee)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">외섬 배송비</dt>
              <dd className="mt-1 tabular-nums">
                {formatCurrency(policy.remoteIslandFee)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">외섬 프로모션</dt>
              <dd className="mt-1">
                {policy.remoteIslandPromotion
                  ? "진행 중 (본섬 요금 적용)"
                  : "꺼짐"}
              </dd>
            </div>
          </dl>
        </section>
      )}

      <section className="space-y-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <Controller
          control={control}
          name="boxFeeEnabled"
          render={({ field }) => (
            <PolicySwitch
              checked={field.value}
              description="한국배송비 · 편의점 · 우체국 요금으로 계산합니다."
              id="box-fee"
              label="박스 단위 새 요금"
              onChange={field.onChange}
            />
          )}
        />

        <div className="space-y-4 border-t border-gray-100 pt-6">
          <PostFeeTable control={control} rows={policy.postFees} />
          <p className="text-xs leading-relaxed text-gray-500">
            한국배송비(5kg까지 NT$990, 초과 1kg당 NT$170)와 편의점 요금(박스당
            NT$70)은 이 화면에서 바꿀 수 없습니다.
          </p>
        </div>
      </section>

      <section className="space-y-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <Controller
          control={control}
          name="freeShippingEnabled"
          render={({ field }) => (
            <PolicySwitch
              checked={field.value}
              description={getFreeShippingDescription(values)}
              id="free-shipping"
              label="무료배송"
              onChange={field.onChange}
            />
          )}
        />

        <div className="space-y-1.5">
          <Label htmlFor="free-shipping-threshold">무료배송 기준 금액</Label>
          <Controller
            control={control}
            name="freeShippingThreshold"
            render={({ field, fieldState }) => (
              <AmountInput
                {...field}
                aria-describedby="free-shipping-threshold-hint"
                className="w-56"
                hasError={fieldState.invalid}
                id="free-shipping-threshold"
              />
            )}
          />
          <div
            className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"
            id="free-shipping-threshold-hint"
          >
            {errors.freeShippingThreshold ? (
              <p className="text-red-600">
                {errors.freeShippingThreshold.message}
              </p>
            ) : (
              <p className="text-gray-500">
                저장된 값 {formatCurrency(saved.freeShippingThreshold)} · 할인
                스위치와 별개 설정입니다.
              </p>
            )}
            {/* 할인을 켤 때는 임계금액도 할인 시작 금액에 맞춘다 (문서 06) */}
            {values.internationalDiscountEnabled &&
              values.freeShippingThreshold !== DISCOUNT_START && (
                <button
                  className="font-medium text-gray-900 underline underline-offset-4 hover:text-gray-600"
                  onClick={() =>
                    setValue("freeShippingThreshold", DISCOUNT_START, {
                      shouldValidate: true,
                    })
                  }
                  type="button"
                >
                  {formatCurrency(DISCOUNT_START)}으로 맞추기
                </button>
              )}
          </div>
        </div>

        <div className="border-t border-gray-100 pt-6">
          <Controller
            control={control}
            name="internationalDiscountEnabled"
            render={({ field }) => (
              <PolicySwitch
                checked={field.value}
                description={`${formatCurrency(DISCOUNT_START)} 이상 주문에 구간별로 하나씩 적용: ${DISCOUNT_TIERS.map((amount) => formatCurrency(amount)).join(" / ")}`}
                id="international-discount"
                label="국제배송비 지원 할인"
                onChange={field.onChange}
              />
            )}
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-100 pt-6">
          <Button
            disabled={!isDirty || isPending}
            onClick={() => reset(saved)}
            type="button"
            variant="outline"
          >
            되돌리기
          </Button>
          <Button disabled={!isDirty || isPending} type="submit">
            {isPending ? "저장 중…" : "저장"}
          </Button>
        </div>
      </section>

      <Dialog onOpenChange={setIsConfirmOpen} open={isConfirmOpen}>
        <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle>
              {switchesToConfirm.map(({ title }) => title).join("과 ")}을
              켤까요?
            </DialogTitle>
            <DialogDescription>
              {switchesToConfirm.map(({ effect }) => effect).join(" ")}
            </DialogDescription>
          </DialogHeader>
          {switchesToConfirm.map(({ key, warning }) => (
            <div
              className="flex gap-2 rounded-md bg-orange-50 px-3 py-2.5 text-sm text-orange-800"
              key={key}
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <p>{warning}</p>
            </div>
          ))}
          <DialogFooter>
            <Button
              onClick={() => setIsConfirmOpen(false)}
              type="button"
              variant="outline"
            >
              취소
            </Button>
            <Button
              disabled={isPending}
              onClick={() => pendingValues && save(pendingValues)}
              type="button"
            >
              {isPending ? "저장 중…" : "켜고 저장"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </form>
  );
}
