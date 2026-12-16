import type { AdminProductItem } from "@shared/services/products";
import { useFormik } from "formik";
import { toast } from "sonner";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@seoul-moment/ui";

import { useUpdateAdminProductItemMutation } from "../hooks";
import { DispatchInfoFields } from "./DispatchInfoFields";
import {
  type DispatchFormValues,
  toDispatchFormValues,
  toDispatchPayload,
  validateDispatchInfo,
} from "../lib/dispatchInfo";
import { getSaveErrorMessage } from "../lib/saveError";

interface DispatchInfoDialogProps {
  product: AdminProductItem | null;
  onClose(): void;
}

/** 목록에서 출고 정보만 빠르게 채우는 창 */
export function DispatchInfoDialog({
  product,
  onClose,
}: DispatchInfoDialogProps) {
  return (
    <Dialog onOpenChange={(open) => !open && onClose()} open={product !== null}>
      <DialogContent className="bg-white">
        {product && (
          <DispatchInfoForm
            key={product.id}
            onClose={onClose}
            product={product}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function DispatchInfoForm({
  product,
  onClose,
}: {
  product: AdminProductItem;
  onClose(): void;
}) {
  const { mutateAsync, isPending } = useUpdateAdminProductItemMutation();

  const formik = useFormik<DispatchFormValues>({
    initialValues: toDispatchFormValues(product),
    validateOnBlur: false,
    validateOnChange: false,
    validate: validateDispatchInfo,
    onSubmit: async (values) => {
      try {
        // variantList 를 넣으면 서버가 SKU 를 새로 만들어 고객 장바구니가 끊긴다
        await mutateAsync({
          productItemId: product.id,
          payload: toDispatchPayload(values),
        });
        toast.success("출고 정보를 저장했습니다.");
        onClose();
      } catch (error) {
        toast.error(
          getSaveErrorMessage(error, "출고 정보를 저장하지 못했습니다."),
        );
      }
    },
  });

  return (
    <form className="grid gap-5" noValidate onSubmit={formik.handleSubmit}>
      <DialogHeader>
        <DialogTitle>출고 정보</DialogTitle>
        <DialogDescription>
          {product.productName ?? `상품 ${product.id}`} (ID {product.id})
        </DialogDescription>
      </DialogHeader>
      <DispatchInfoFields
        disabled={isPending}
        errors={formik.errors}
        onChange={(field, value) => formik.setFieldValue(field, value)}
        values={formik.values}
      />
      <DialogFooter>
        <Button
          disabled={isPending}
          onClick={onClose}
          type="button"
          variant="outline"
        >
          취소
        </Button>
        <Button disabled={isPending} type="submit">
          {isPending ? "저장 중..." : "저장"}
        </Button>
      </DialogFooter>
    </form>
  );
}
