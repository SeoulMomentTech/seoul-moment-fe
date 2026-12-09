"use client";

import AuthOnly from "@shared/lib/components/AuthOnly";

import { InterestSection, ProfileHeader } from "@features/mypage";
import { MyPageInfoList } from "@widgets/mypage-info-list";
import { MyPageSidebar } from "@widgets/mypage-sidebar";

export function MyPage() {
  return (
    <AuthOnly>
      <div className="mt-12.5 pb-25 pt-15 max-sm:mt-12.5 max-sm:gap-7.5 mx-auto flex w-full max-w-7xl gap-5 max-sm:flex-col max-sm:pb-10 max-sm:pt-5">
        <MyPageSidebar className="w-76.25 shrink-0 max-sm:hidden" />
        <div className="min-w-238.75 max-sm:gap-7.5 flex flex-1 flex-col gap-10 max-sm:min-w-full max-sm:px-5">
          <ProfileHeader />
          {/* <SummaryStats /> */}
          {/* <BnrBanner /> */}
          <InterestSection />
          <MyPageInfoList className="sm:hidden" />
        </div>
      </div>
    </AuthOnly>
  );
}
