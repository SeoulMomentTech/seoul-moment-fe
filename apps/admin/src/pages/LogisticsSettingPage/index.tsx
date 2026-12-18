import { useState } from "react";

import { AlertTriangle } from "lucide-react";

import { zodResolver } from "@hookform/resolvers/zod";
import { AmountInput } from "@pages/ShippingPolicyPage/components/AmountInput";
import { CompactInput } from "@shared/components/compact-form";
import { PageHeader } from "@shared/components/page-header";
import { LOGISTICS_CHANNELS } from "@shared/constants/logistics";
import type {
  AdminLogisticsChannel,
  GetAdminLogisticsSettingResponse,
} from "@shared/services/logistics";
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
  Switch,
} from "@seoul-moment/ui";

import {
  useAdminLogisticsSettingQuery,
  useUpdateAdminLogisticsSettingMutation,
} from "./hooks";
import {
  buildSettingPatch,
  type EditableLogisticsSetting,
  getNewlyClosedBrands,
  toEditableSetting,
} from "./lib/settingPatch";

const CHANNEL_VALUES = LOGISTICS_CHANNELS.map(({ value }) => value);

/** 비어 있으면 통과한다 (아직 입력하지 않은 발송인) */
const optionalPattern = (pattern: RegExp, message: string) =>
  z
    .string()
    .trim()
    .refine((value) => !value || pattern.test(value), message);

const settingSchema = z.object({
  channels: z.array(
    z.object({
      channel: z.custom<AdminLogisticsChannel>(),
      enabled: z.boolean(),
      limit: z.number().int().min(0).nullable(),
    }),
  ),
  senderName: optionalPattern(
    /^(?:[一-鿿]{2,5}|[A-Za-z]{4,10})$/,
    "중문 2~5자 또는 영문 4~10자로 입력해주세요",
  ),
  senderCellphone: optionalPattern(
    /^09\d{8}$/,
    "09로 시작하는 숫자 10자리로 입력해주세요",
  ),
  senderCompanyName: z.string(),
  senderZipCode: optionalPattern(/^\d{3,6}$/, "숫자 3~6자리로 입력해주세요"),
  senderAddress: optionalPattern(/^.{7,60}$/, "7~60자로 입력해주세요"),
});

export function LogisticsSettingPage() {
  const { data, isLoading } = useAdminLogisticsSettingQuery();
  const setting = data?.data;

  return (
    <div className="p-8 pt-24">
      <PageHeader
        description="ECPay 에 접수할 배송 방식과 발송인을 정합니다. 방식을 끄면 고객 화면에서도 그 편의점을 고를 수 없습니다."
        title="배송 접수 설정"
      />

      {isLoading || !setting ? (
        <div className="max-w-2xl space-y-3 rounded-lg border border-gray-200 bg-white p-6">
          <Skeleton className="h-5 w-40" rounded />
          <Skeleton className="h-9 w-full" rounded />
          <Skeleton className="h-16 w-full" rounded />
        </div>
      ) : (
        // 저장 뒤 서버 값이 바뀌면 폼을 새 값으로 다시 시작한다
        <SettingForm key={JSON.stringify(setting)} setting={setting} />
      )}
    </div>
  );
}

function SettingForm({
  setting,
}: {
  setting: GetAdminLogisticsSettingResponse;
}) {
  const saved = toEditableSetting(setting, CHANNEL_VALUES);

  const {
    control,
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<EditableLogisticsSetting>({
    resolver: zodResolver(settingSchema),
    mode: "onChange",
    defaultValues: saved,
  });

  const [pendingValues, setPendingValues] =
    useState<EditableLogisticsSetting | null>(null);
  // 닫히는 동안 문구가 비지 않게 pendingValues 는 남겨 두고 열림만 따로 관리한다
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { mutate, isPending } = useUpdateAdminLogisticsSettingMutation();

  const values = watch();
  const isDirty = Object.keys(buildSettingPatch(saved, values)).length > 0;
  const closedBrands = pendingValues
    ? getNewlyClosedBrands(saved, pendingValues)
    : [];

  const save = (next: EditableLogisticsSetting) => {
    mutate(buildSettingPatch(saved, next), {
      onSuccess: () => {
        toast.success("배송 접수 설정을 저장했습니다.");
        setIsConfirmOpen(false);
      },
      onError: () => setIsConfirmOpen(false),
    });
  };

  const onSubmit = (next: EditableLogisticsSetting) => {
    if (getNewlyClosedBrands(saved, next).length > 0) {
      setPendingValues(next);
      setIsConfirmOpen(true);
      return;
    }
    save(next);
  };

  return (
    <form className="max-w-2xl space-y-6" onSubmit={handleSubmit(onSubmit)}>
      <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold">배송 방식과 분실 보상 한도</h2>
        <p className="mt-1 text-xs text-gray-500">
          ECPay 계약이 끝난 방식만 켭니다. 우체국은 관리자 자동 접수만 켜고
          끄며, 고객의 주소배송 선택과는 상관없습니다. 한도를 비워 두면 경고하지
          않습니다.
        </p>
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-xs text-gray-500">
              <th className="py-2 font-medium">방식</th>
              <th className="w-20 py-2 font-medium">사용</th>
              <th className="w-48 py-2 font-medium">보상 한도</th>
            </tr>
          </thead>
          <tbody>
            {LOGISTICS_CHANNELS.map(({ value, label }, index) => (
              <tr
                className="border-b border-gray-100 last:border-0"
                key={value}
              >
                <td className="py-2.5">
                  <label htmlFor={`channel-${value}`}>{label}</label>
                </td>
                <td className="py-2.5">
                  <Controller
                    control={control}
                    name={`channels.${index}.enabled`}
                    render={({ field }) => (
                      <Switch
                        checked={field.value}
                        // 공용 Switch 의 토큰이 어드민 테마에 없어 트랙 색을 직접 준다
                        className="data-[state=checked]:bg-gray-900 data-[state=unchecked]:bg-gray-300"
                        id={`channel-${value}`}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                </td>
                <td className="py-2.5">
                  <Controller
                    control={control}
                    name={`channels.${index}.limit`}
                    render={({ field, fieldState }) => (
                      <AmountInput
                        aria-label={`${label} 보상 한도`}
                        hasError={fieldState.invalid}
                        name={field.name}
                        onBlur={field.onBlur}
                        // 비우면 미설정(null)이다
                        onChange={(limit) =>
                          field.onChange(Number.isNaN(limit) ? null : limit)
                        }
                        placeholder="미설정"
                        value={field.value ?? NaN}
                      />
                    )}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="space-y-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-base font-semibold">발송인</h2>
          <p className="mt-1 text-xs text-gray-500">
            편의점은 이름과 휴대폰만, 우체국은 우편번호와 주소까지 있어야
            접수됩니다. 바꿔도 이미 접수한 박스의 발송인은 그대로입니다.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <SenderField
            error={errors.senderName?.message}
            hint="반송품을 신분증으로 찾아야 해서 실명이어야 합니다"
            id="sender-name"
            label="이름"
            {...register("senderName")}
          />
          <SenderField
            error={errors.senderCellphone?.message}
            id="sender-cellphone"
            inputMode="numeric"
            label="휴대폰"
            {...register("senderCellphone")}
          />
        </div>
        <SenderField
          hint="관리용이며 ECPay 로 보내지 않습니다"
          id="sender-company"
          label="회사명"
          {...register("senderCompanyName")}
        />
        <div className="grid grid-cols-[8rem_1fr] gap-4">
          <SenderField
            error={errors.senderZipCode?.message}
            id="sender-zip"
            inputMode="numeric"
            label="우편번호"
            {...register("senderZipCode")}
          />
          <SenderField
            error={errors.senderAddress?.message}
            id="sender-address"
            label="주소"
            {...register("senderAddress")}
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
              {closedBrands.join(" · ")} 방식을 모두 끌까요?
            </DialogTitle>
            <DialogDescription>
              저장하는 즉시 고객이 주문서에서 이 편의점을 고를 수 없습니다.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 rounded-md bg-orange-50 px-3 py-2.5 text-sm text-orange-800">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <p>
              이미 들어온 주문의 박스는 이 편의점으로 접수할 수 없게 됩니다.
            </p>
          </div>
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
              {isPending ? "저장 중…" : "끄고 저장"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </form>
  );
}

interface SenderFieldProps extends React.ComponentProps<typeof CompactInput> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
}

function SenderField({ id, label, hint, error, ...props }: SenderFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <CompactInput
        aria-invalid={!!error}
        autoComplete="off"
        id={id}
        {...props}
      />
      {error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : (
        hint && <p className="text-xs text-gray-500">{hint}</p>
      )}
    </div>
  );
}
