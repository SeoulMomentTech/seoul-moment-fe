"use client";

import AuthOnly from "@shared/lib/components/AuthOnly";

import { OrderList } from "@features/order";
import { MyPageBackLink, MyPageSidebar } from "@widgets/mypage-sidebar";

/** 마이페이지 레이아웃(사이드바 + 본문) 안의 주문내역 */
export function MyPageOrderList() {
  return (
    <AuthOnly>
      <div className="mt-12.5 pb-25 pt-15 max-sm:mt-12.5 max-sm:gap-7.5 mx-auto flex w-full max-w-7xl gap-5 max-sm:flex-col max-sm:pb-10 max-sm:pt-5">
        <MyPageSidebar className="w-76.25 shrink-0 max-sm:hidden" />
        <div className="min-w-0 flex-1 max-sm:px-5">
          <MyPageBackLink className="mb-4" href="/mypage" />
          <OrderList />
        </div>
      </div>
    </AuthOnly>
  );
}
