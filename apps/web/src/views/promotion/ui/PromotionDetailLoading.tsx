import { cn } from "@shared/lib/style";

import { Skeleton } from "@seoul-moment/ui";

/**
 * PromotionPage 의 실제 렌더 구조를 그대로 따라가는 스켈레톤.
 *
 * 두 가지를 지킨다.
 * - 섹션 순서/배경/패딩은 실제 컴포넌트와 동일하게 둔다. 로딩 → 데이터 전환에서
 *   페이지 리듬이 바뀌지 않아야 한다.
 * - 텍스트 자리 스켈레톤 높이는 글자 높이가 아니라 line box 높이(font-size * 1.5,
 *   `leading-none` 인 곳은 font-size)로 맞춘다. 그래야 전체 높이가 실제와 어긋나지 않는다.
 *
 * VStack/HStack 은 정렬을 inline style 로 걸기 때문에 `max-sm:items-*` 클래스가
 * 먹지 않는다. 즉 실제 화면은 모바일에서도 가운데 정렬이므로 여기서도 items-center 를 쓴다.
 *
 * 렌더 개수(브랜드 탭·상품·팝업 탭·쿠폰·공지)는 API 응답에 따라 달라지므로
 * 대표적인 개수로 고정한다.
 */
export default function PromotionDetailLoading() {
  return (
    <>
      {/* MainBanner */}
      <section
        className={cn(
          "min-w-7xl h-139 pt-14",
          "max-sm:h-164 max-sm:min-w-full",
        )}
      >
        <Skeleton className="h-full w-full" />
      </section>

      {/* BrandTab */}
      <nav className="border-b border-black/10 bg-white">
        <div
          className={cn(
            "w-7xl gap-12.5 mx-auto flex justify-center",
            "scrollbar-hide max-sm:w-full max-sm:justify-start max-sm:gap-5 max-sm:overflow-x-auto max-sm:px-5",
          )}
        >
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              className="flex shrink-0 flex-col items-center gap-4 border-b-2 border-transparent py-5"
              key={`brand-tab-${idx + 1}`}
            >
              <Skeleton className="size-12.5 rounded-full max-sm:size-10" />
              {/* text-body-3 + leading-none */}
              <Skeleton className="w-15 h-3.5" />
            </div>
          ))}
        </div>
      </nav>

      {/* BrandIntroduction */}
      <section className={cn("w-7xl mx-auto bg-white py-10", "max-sm:w-full")}>
        <div className="max-w-211.5 mx-auto px-4 max-sm:px-5">
          <div className="gap-7.5 flex flex-col items-center">
            {/* 좋아요 / 공유 (모바일은 좌측에 브랜드명) */}
            <div className="flex w-full items-center justify-end max-sm:justify-between">
              <Skeleton className="h-4.5 w-22.5 hidden max-sm:block" />
              <div className="flex items-center gap-2.5">
                <Skeleton className="size-6" />
                <Skeleton className="size-6" />
              </div>
            </div>

            {/* 브랜드명 + 로고 */}
            <div className="flex flex-col items-center gap-4">
              <Skeleton className="h-5.25 w-25 max-sm:hidden" />
              <Skeleton className="w-38.25 h-20" />
            </div>

            {/* 소개 + 안내 문구 */}
            <div className="flex w-full flex-col items-center gap-5">
              <div className="flex w-full flex-col items-center gap-1">
                <Skeleton className="h-5.25 w-full" />
                <Skeleton className="h-5.25 w-full" />
                <Skeleton className="h-5.25 w-[70%]" />
              </div>
              <Skeleton className="h-4.5 w-full" />
            </div>

            {/* 브랜드 / 쇼핑 버튼 */}
            <div className="flex gap-2.5 max-sm:w-full">
              <Skeleton className="w-31 max-sm:h-9.5 max-sm:w-38.75 h-12 rounded-sm max-sm:flex-1" />
              <Skeleton className="w-31 max-sm:h-9.5 max-sm:w-38.75 h-12 rounded-sm max-sm:flex-1" />
            </div>
          </div>
        </div>
      </section>

      {/* BrandLookbook - 섹션 타입은 응답에 따라 달라지므로 단일/2단 조합으로 대표한다 */}
      <section
        className={cn(
          "min-w-7xl py-25 mx-auto overflow-hidden bg-neutral-50",
          "max-sm:min-w-auto max-sm:py-15",
        )}
      >
        <div className="gap-25 max-sm:gap-15 flex flex-col items-center">
          {/* TYPE_1 */}
          <Skeleton className="h-236 w-157.5 max-sm:h-135 max-sm:w-full" />
          {/* TYPE_2 */}
          <div className="max-w-266 px-4 max-sm:w-full max-sm:px-0">
            <div className="gap-7.5 flex items-center max-sm:gap-0">
              {Array.from({ length: 2 }).map((_, idx) => (
                <Skeleton
                  className="h-161 w-129.25 max-sm:h-54.5 flex-1"
                  key={`lookbook-pair-${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BrandSpecialEvent */}
      <section className="py-25 max-sm:py-15 w-full border-b border-black/10 bg-white">
        <div className="max-sm:min-w-auto min-w-7xl mx-auto max-w-[1920px] px-4 max-sm:px-5">
          <div className="gap-12.5 flex flex-col items-center">
            {/* text-title-2 / max-sm:text-title-3 */}
            <Skeleton className="w-55 max-sm:w-45 h-12 max-sm:h-9" />
            <div
              className={cn(
                "grid w-full max-w-7xl grid-cols-4 gap-x-5 gap-y-10",
                "max-sm:grid-cols-2 max-sm:gap-y-5",
              )}
            >
              {Array.from({ length: 8 }).map((_, idx) => (
                <SpecialProductCardSkeleton
                  key={`special-product-${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BrandOfflinePopup */}
      <section
        className={cn(
          "min-w-7xl py-25 w-full border-b border-black/10 bg-white",
          "max-sm:min-w-auto max-sm:py-15",
        )}
      >
        <div className="mx-auto max-w-7xl px-4 max-sm:px-0">
          <div className="gap-15 max-sm:gap-7.5 flex flex-col items-center">
            {/* text-title-2 / max-sm:text-title-4 */}
            <Skeleton className="w-65 max-sm:h-7.5 max-sm:w-50 h-12" />

            {/* 날짜 탭 */}
            <div className="scrollbar-hide w-full max-sm:overflow-x-auto max-sm:px-5">
              <div className="flex justify-center gap-2.5 max-sm:w-max">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <Skeleton
                    className="w-22.5 h-10 shrink-0 rounded-full"
                    key={`popup-tab-${idx + 1}`}
                  />
                ))}
              </div>
            </div>

            {/* 슬라이더 + 정보 */}
            <div className="max-sm:gap-7.5 flex w-full flex-row gap-10 max-sm:flex-col">
              <Skeleton className="h-100 w-157.5 max-sm:h-57.5 shrink-0 max-sm:w-full" />
              <div className="flex flex-1 flex-col justify-center gap-10 max-sm:gap-5 max-sm:px-5">
                {/* text-title-3 / max-sm:text-body-1 */}
                <Skeleton className="max-sm:h-6.75 h-9 w-60" />
                <div className="gap-7.5 flex w-full flex-col max-sm:gap-2">
                  {["location", "date", "time", "address"].map((row) => (
                    <div className="flex w-full gap-4" key={`popup-row-${row}`}>
                      <Skeleton className="h-5.25 w-15 shrink-0" />
                      <Skeleton className="h-5.25 w-45" />
                    </div>
                  ))}
                  <div className="flex w-full flex-col gap-4">
                    <Skeleton className="h-5.25 w-20" />
                    <div className="flex w-full flex-col gap-1">
                      <Skeleton className="h-5.25 w-full" />
                      <Skeleton className="h-5.25 w-[85%]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 지도 */}
            <Skeleton className="h-75 max-sm:h-32.5 w-full" />
          </div>
        </div>
      </section>

      {/* BrandOnlineEvent */}
      <section className="w-full bg-white">
        {/* 쿠폰 이벤트 */}
        <div
          className={cn(
            "min-w-7xl pb-12.5 pt-35 mx-auto flex w-full flex-col items-center gap-10",
            "max-sm:pt-12.5 max-sm:min-w-full max-sm:pb-5",
          )}
        >
          <Skeleton className="w-75 max-sm:h-7.5 max-sm:w-55 h-12" />
          <div className="scrollbar-hide w-full overflow-x-auto max-sm:px-5">
            <div className="mx-auto flex w-fit justify-center gap-2.5 max-sm:w-max">
              {Array.from({ length: 2 }).map((_, idx) => (
                <EventCardSkeleton key={`event-coupon-${idx + 1}`} />
              ))}
            </div>
          </div>
        </div>

        {/* 공지 */}
        <div
          className={cn(
            "w-full bg-neutral-50 py-10",
            "max-lg:w-7xl",
            "max-sm:py-7.5 max-sm:w-full max-sm:px-5",
          )}
        >
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-5">
            <Skeleton className="h-5.25 w-30" />
            <div className="flex flex-col gap-3 pl-2">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Skeleton
                  className="h-5.25 w-full last:w-[60%]"
                  key={`notice-${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* 브랜드 링크 (실제로는 브랜드 컬러 배경) */}
        <div className="gap-12.5 py-18.5 flex w-full flex-col items-center bg-neutral-100 max-sm:px-5 max-sm:py-20">
          <Skeleton className="h-25 w-103.25 max-sm:h-17 max-sm:w-[288px]" />
          <div className="max-w-103.25 flex w-full justify-center gap-2.5 max-sm:max-w-full">
            <Skeleton className="h-13 w-31 max-sm:w-38.75 rounded-sm" />
            <Skeleton className="h-13 w-31 max-sm:w-38.75 rounded-sm" />
          </div>
        </div>
      </section>
    </>
  );
}

function SpecialProductCardSkeleton() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <Skeleton className="aspect-305/407 w-76.25 max-sm:w-full" />
      <div className="flex w-full flex-col gap-4">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2.5">
            {/* brandName: text-body-5 */}
            <Skeleton className="h-4.5 w-20" />
            {/* productName: text-body-3 + leading-tight */}
            <Skeleton className="h-4.5 w-45 max-sm:w-full" />
          </div>
          {/* price: text-body-2 / max-sm:text-body-3 */}
          <Skeleton className="w-25 max-sm:h-5.25 h-6" />
        </div>
        <div className="flex gap-2.5">
          <Skeleton className="h-4.75 w-11" />
          <Skeleton className="h-4.75 w-16" />
        </div>
      </div>
    </div>
  );
}

function EventCardSkeleton() {
  return (
    <div
      className={cn(
        "h-146.5 w-155 gap-7.5 flex shrink-0 flex-col items-center",
        "py-7.5 border border-solid border-black/10 bg-white px-4",
        "max-sm:h-auto max-sm:w-[320px]",
      )}
    >
      <div className="flex w-full justify-center border-b border-solid border-black/10 pb-5">
        {/* text-body-1 + leading-none */}
        <Skeleton className="h-4.5 w-50" />
      </div>
      <div className="gap-7.5 flex w-full flex-col items-center">
        {/* text-body-3 + leading-none */}
        <Skeleton className="w-65 h-3.5 max-sm:w-full" />
        <Skeleton className="h-96.5 max-sm:h-50 w-full border border-solid border-black/10" />
      </div>
    </div>
  );
}
