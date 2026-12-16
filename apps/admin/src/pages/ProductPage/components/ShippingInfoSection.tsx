import type { FormikProps } from "formik";

import { Input, Label } from "@seoul-moment/ui";

import type { ProductFormValues } from "../types";
import { DispatchInfoFields } from "./DispatchInfoFields";

interface ShippingInfoSectionProps {
  formik: FormikProps<ProductFormValues>;
  isPending: boolean;
}

export function ShippingInfoSection({
  formik,
  isPending,
}: ShippingInfoSectionProps) {
  const { values, handleChange } = formik;

  return (
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-200 px-6 py-4">
        <h3 className="text-base font-semibold">배송 정보</h3>
      </div>
      <div className="grid grid-cols-2 gap-4 px-6 py-5">
        <div className="space-y-2">
          <Label htmlFor="shippingCost">배송비 *</Label>
          <Input
            className="h-10 bg-white"
            disabled={isPending}
            id="shippingCost"
            name="shippingCost"
            onChange={handleChange}
            placeholder="배송비"
            type="number"
            value={values.shippingCost}
          />
          {formik.errors.shippingCost && (
            <p className="text-xs text-red-500">{formik.errors.shippingCost}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="shippingInfo">배송 소요 예상일 *</Label>
          <Input
            className="h-10 bg-white"
            disabled={isPending}
            id="shippingInfo"
            name="shippingInfo"
            onChange={handleChange}
            placeholder="배송 소요 예상일"
            type="number"
            value={values.shippingInfo}
          />
          {formik.errors.shippingInfo && (
            <p className="text-xs text-red-500">{formik.errors.shippingInfo}</p>
          )}
        </div>
      </div>
      <div className="border-t border-gray-200 px-6 py-5">
        <DispatchInfoFields
          disabled={isPending}
          errors={formik.errors}
          onChange={(field, value) => formik.setFieldValue(field, value)}
          values={values}
        />
      </div>
    </div>
  );
}
