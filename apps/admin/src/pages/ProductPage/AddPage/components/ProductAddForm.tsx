import { useEffect, type ChangeEvent, type FormEvent } from "react";

import { useNavigate } from "react-router";

import { PATH } from "@shared/constants/route";
import type { CreateAdminProductItemRequest } from "@shared/services/products";
import { stripImageDomain, uploadImageFile } from "@shared/utils/image";
import { useFormik } from "formik";
import { toast } from "sonner";

import { Button } from "@seoul-moment/ui";

import { OptionValueModal } from "../../components/OptionValueModal";
import { ProductBasicInfoSection } from "../../components/ProductBasicInfoSection";
import { ProductImageSection } from "../../components/ProductImageSection";
import { ShippingInfoSection } from "../../components/ShippingInfoSection";
import { VariantSection } from "../../components/VariantSection";
import {
  useCreateAdminProductItemMutation,
  useOptionValueModal,
} from "../../hooks";
import {
  getFirstDispatchError,
  toDispatchPayload,
} from "../../lib/dispatchInfo";
import { getSaveErrorMessage } from "../../lib/saveError";
import type { ProductFormValues, VariantForm } from "../../types";
import {
  createEmptyVariant,
  createInitialValues,
  duplicateVariant,
  parseOptionValueIds,
  validateProductForm,
} from "../../utils";

export default function ProductAddForm() {
  const navigate = useNavigate();

  const { mutateAsync: createProductItem, isPending } =
    useCreateAdminProductItemMutation({
      onSuccess: () => navigate(PATH.PRODUCTS),
    });

  const formik = useFormik<ProductFormValues>({
    initialValues: createInitialValues(),
    validateOnBlur: false,
    validateOnChange: false,
    validate: validateProductForm,
    onSubmit: async (values) => {
      // mainImageFile이 없어도 mainImagePreview가 있으면 통과되지만,
      // Add 모드에서는 mainImageFile이 필수이므로 validateProductForm이 잡아줌.
      // (단, createInitialValues에서 preview가 ""이므로)

      if (!values.mainImageFile) {
        // 이론상 validate에서 걸러지므로 여기에 도달하지 않음
        return;
      }

      try {
        const { imagePath } = await uploadImageFile(
          values.mainImageFile,
          "product",
        );

        const payload: CreateAdminProductItemRequest = {
          productId: Number(values.productId),
          mainImageUrl: stripImageDomain(imagePath),
          price: Number(values.price),
          discountPrice: values.discountPrice
            ? Number(values.discountPrice)
            : undefined,
          shippingCost: Number(values.shippingCost),
          shippingInfo: Number(values.shippingInfo),
          ...toDispatchPayload(values),
          imageUrlList: values.imageUrlList.length
            ? values.imageUrlList.map(stripImageDomain)
            : undefined,
          variantList: values.variants.map((variant) => ({
            sku: variant.sku.trim(),
            stockQuantity: Number(variant.stockQuantity),
            optionValueIdList: parseOptionValueIds(variant.optionValueIds),
          })),
        };

        await createProductItem(payload);
      } catch (error) {
        console.error("상품 아이템 등록 오류:", error);
        alert(
          getSaveErrorMessage(
            error,
            "상품 아이템을 등록하는 중 오류가 발생했습니다.",
          ),
        );
      }
    },
  });

  const {
    isOpen: isOptionModalOpen,
    selectedOptionId,
    selectedValueIds,
    openModal: handleOpenOptionModal,
    closeModal: handleCloseOptionModal,
    selectOption: handleSelectOption,
    toggleValue: handleToggleValue,
    confirmSelection: handleConfirmOptionValues,
  } = useOptionValueModal({
    variants: formik.values.variants,
    onUpdateVariants: (newVariants) =>
      formik.setFieldValue("variants", newVariants),
  });

  // Clean up object URL to prevent memory leaks
  useEffect(() => {
    return () => {
      if (formik.values.mainImagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(formik.values.mainImagePreview);
      }
    };
  }, [formik.values.mainImagePreview]);

  const handleAddVariant = () =>
    formik.setFieldValue("variants", [
      ...formik.values.variants,
      createEmptyVariant(),
    ]);

  const handleDuplicateVariant = (index: number) => {
    const { variants } = formik.values;
    formik.setFieldValue("variants", [
      ...variants.slice(0, index + 1),
      duplicateVariant(variants[index]),
      ...variants.slice(index + 1),
    ]);
  };

  const handleRemoveVariant = (index: number) =>
    formik.setFieldValue(
      "variants",
      formik.values.variants.filter((_, idx) => idx !== index),
    );

  const handleVariantChange = (
    index: number,
    field: keyof VariantForm,
    value: VariantForm[keyof VariantForm],
  ) => {
    formik.setFieldValue(
      "variants",
      formik.values.variants.map((variant, idx) =>
        idx === index ? { ...variant, [field]: value } : variant,
      ),
    );
  };

  const handleVariantUpdate = (index: number, nextVariant: VariantForm) => {
    formik.setFieldValue(
      "variants",
      formik.values.variants.map((variant, idx) =>
        idx === index ? nextVariant : variant,
      ),
    );
  };

  // 변형·출고 정보 에러 문구는 섹션 안에 있어 저장 버튼을 누를 때 화면 밖일 수 있으므로 토스트로도 알린다.
  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = await formik.validateForm();
    const message = errors.variants ?? getFirstDispatchError(errors);
    if (message) {
      toast.error(message as string);
    }
    await formik.submitForm();
  };

  const handleMainImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    // Revoke previous object URL if exists
    if (formik.values.mainImagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(formik.values.mainImagePreview);
    }
    formik.setFieldValue("mainImageFile", file);
    formik.setFieldValue("mainImagePreview", URL.createObjectURL(file));
  };

  const handleMainImageClear = () => {
    // Revoke previous object URL if exists
    if (formik.values.mainImagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(formik.values.mainImagePreview);
    }
    formik.setFieldValue("mainImageFile", null);
    formik.setFieldValue("mainImagePreview", "");
  };

  return (
    <>
      <form className="space-y-6" onSubmit={handleFormSubmit}>
        <ProductBasicInfoSection formik={formik} isPending={isPending} />
        <ShippingInfoSection formik={formik} isPending={isPending} />
        <div className="space-y-1">
          <ProductImageSection
            imageUrlList={formik.values.imageUrlList}
            mainImagePreview={formik.values.mainImagePreview}
            onImageUrlListChange={(urls) =>
              formik.setFieldValue("imageUrlList", urls)
            }
            onMainImageChange={handleMainImageChange}
            onMainImageClear={handleMainImageClear}
          />
          {formik.errors.mainImageFile && (
            <p className="text-xs text-red-500">
              {formik.errors.mainImageFile}
            </p>
          )}
        </div>
        <VariantSection
          error={formik.errors.variants as string | undefined}
          isPending={isPending}
          onAddVariant={handleAddVariant}
          onDuplicateVariant={handleDuplicateVariant}
          onOpenOptionModal={handleOpenOptionModal}
          onRemoveVariant={handleRemoveVariant}
          onUpdateVariant={handleVariantUpdate}
          onVariantChange={handleVariantChange}
          variants={formik.values.variants}
        />

        <div className="flex justify-end gap-3">
          <Button className="w-35" disabled={isPending} type="submit">
            {isPending ? "저장 중..." : "저장"}
          </Button>
          <Button
            className="w-35"
            disabled={isPending}
            onClick={() => navigate(PATH.PRODUCTS)}
            type="button"
            variant="outline"
          >
            취소
          </Button>
        </div>
      </form>

      <OptionValueModal
        isOpen={isOptionModalOpen}
        onClose={handleCloseOptionModal}
        onConfirm={handleConfirmOptionValues}
        onSelectOption={handleSelectOption}
        onToggleValue={handleToggleValue}
        selectedOptionId={selectedOptionId}
        selectedValueIds={selectedValueIds}
      />
    </>
  );
}
