import { type ReactNode } from "react";

import { Link, useLocation } from "react-router";

import {
  LayoutDashboard,
  Package,
  Image,
  Tag,
  Newspaper,
  BookOpenText,
  Ticket,
  Users,
  ClipboardList,
  Settings,
} from "lucide-react";

import { PATH } from "@shared/constants/route";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  cn,
  HStack,
} from "@seoul-moment/ui";

import type { MenuItem } from "./layout";

interface SidebarProps {
  selectedMenu?: MenuItem;
  isMobileMenuOpen: boolean;
  onMobileMenuClose(): void;
}

interface SubMenuItem {
  id: MenuItem;
  label: string;
  path: string;
}

interface MenuItemConfig {
  id: MenuItem;
  label: string;
  path?: string;
  icon: ReactNode;
  subItems?: SubMenuItem[];
}

const menuItems: MenuItemConfig[] = [
  {
    id: "dashboard",
    path: PATH.INDEX,
    label: "대시보드",
    icon: <LayoutDashboard className="h-5 w-5" />,
  },
  {
    id: "members",
    path: PATH.MEMBERS,
    label: "회원 관리",
    icon: <Users className="h-5 w-5" />,
  },
  {
    id: "orders",
    label: "주문 관리",
    path: "",
    icon: <ClipboardList className="h-5 w-5" />,
    subItems: [
      { id: "orders", label: "주문 목록", path: PATH.ORDERS },
      { id: "shipments", label: "통관·물류", path: PATH.SHIPMENTS },
      { id: "refunds", label: "취소/환불 내역", path: PATH.REFUNDS },
      { id: "logistics", label: "배송 접수", path: PATH.LOGISTICS },
    ],
  },
  //{
  //  id: "users",
  //  label: "사용자 관리",
  //  icon: <Users className="h-5 w-5" />,
  //  subItems: [
  //    { id: "users", label: "전체 사용자" },
  //    { id: "user-roles", label: "권한 관리" },
  //    { id: "user-groups", label: "그룹 관리" },
  //  ],
  //},
  {
    id: "banner",
    label: "배너 관리",
    path: "",
    icon: <Image className="h-5 w-5" />,
    subItems: [
      { id: "home-banner", label: "홈 배너", path: PATH.HOME_BANNER },
      {
        id: "product-banner",
        label: "상품 배너",
        path: PATH.PRODUCT_BANNER,
      },
    ],
  },
  {
    id: "products",
    label: "상품 관리",
    path: "",
    icon: <Package className="h-5 w-5" />,
    subItems: [
      { id: "products", label: "전체 상품", path: PATH.PRODUCTS },
      { id: "product-master", label: "상품 대주제", path: PATH.PRODUCT_MASTER },
      { id: "categories", label: "카테고리", path: PATH.PRODUCT_CATEGORIES },
      {
        id: "product-categories",
        label: "서브 카테고리",
        path: PATH.PRODUCT_SUB_CATEGORIES,
      },
      {
        id: "product-options",
        label: "상품 옵션",
        path: PATH.PRODUCT_OPTIONS,
      },
    ],
  },
  {
    id: "news",
    label: "뉴스 관리",
    path: "",
    icon: <Newspaper className="h-5 w-5" />,
    subItems: [
      { id: "news", label: "뉴스 목록", path: PATH.NEWS },
      {
        id: "news-category",
        label: "카테고리 관리",
        path: PATH.NEWS_CATEGORY,
      },
      {
        id: "news-hashtag",
        label: "해시태그 관리",
        path: PATH.NEWS_HASHTAG,
      },
    ],
  },
  {
    id: "article",
    label: "아티클 관리",
    path: PATH.ARTICLE,
    icon: <BookOpenText className="h-5 w-5" />,
  },
  {
    id: "brand",
    label: "브랜드 관리",
    path: "",
    icon: <Tag className="h-5 w-5" />,
    subItems: [
      { id: "brand", label: "전체 브랜드", path: PATH.BRAND },
      { id: "brand-promotion", label: "이벤트 관리", path: PATH.BRAND_PROMOTION },
    ],
  },
  {
    id: "promotion",
    label: "프로모션 관리",
    path: PATH.PROMOTION,
    icon: <Ticket className="h-5 w-5" />,
  },
  {
    id: "settings",
    label: "설정",
    path: "",
    icon: <Settings className="h-5 w-5" />,
    subItems: [
      {
        id: "shipping-policy",
        label: "배송비 정책",
        path: PATH.SHIPPING_POLICY,
      },
      {
        id: "logistics-setting",
        label: "배송 접수 설정",
        path: PATH.LOGISTICS_SETTING,
      },
      { id: "user-roles", label: "관리자 권한", path: PATH.ADMIN_ROLES },
    ],
  },
];

const defaultExpandedMenus: MenuItem[] = [
  "orders",
  "users",
  "products",
  "brand",
  "news",
  "settings",
];

export default function Sidebar({
  isMobileMenuOpen,
  onMobileMenuClose,
}: SidebarProps) {
  const { pathname } = useLocation();

  // 현재 경로를 접두어로 갖는 메뉴 경로 중 가장 구체적인(긴) 경로를 활성 처리한다.
  const allPaths = menuItems
    .flatMap((item) =>
      item.subItems
        ? item.subItems.map((subItem) => subItem.path)
        : item.path
          ? [item.path]
          : [],
    )
    .filter(Boolean);

  const activePath = allPaths
    .filter((path) => pathname === path || pathname.startsWith(`${path}/`))
    .sort((a, b) => b.length - a.length)[0];

  const isPathActive = (path?: string) =>
    Boolean(path) && path === activePath;

  const isSubItemSelected = (item: MenuItemConfig) =>
    item.subItems?.some((subItem) => isPathActive(subItem.path)) ?? false;

  return (
    <>
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onMobileMenuClose}
        />
      )}
      <aside
        className={cn(
          "fixed bottom-0 left-0 top-16 z-40 w-56 overflow-y-auto border-r border-gray-200 bg-white",
          "transition-transform duration-300 ease-in-out lg:translate-x-0",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <nav className="space-y-1 p-2">
          <Accordion
            className="space-y-1"
            defaultValue={defaultExpandedMenus}
            type="multiple"
          >
            {menuItems.map((item) => {
              const isSelected =
                (!item.subItems && isPathActive(item.path)) ||
                isSubItemSelected(item);

              if (item.subItems) {
                return (
                  <AccordionItem
                    className="border-none"
                    key={item.id}
                    value={item.id}
                  >
                    <AccordionTrigger
                      className={cn(
                        "items-center rounded-lg px-4 py-3 text-sm transition-colors",
                        isSelected
                          ? "bg-gray-900 text-white"
                          : "text-gray-700 hover:bg-gray-100",
                      )}
                    >
                      <HStack className="flex-1 text-left" gap={12}>
                        {item.icon}
                        <span>{item.label}</span>
                      </HStack>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-1 pb-0 pt-2">
                      {item.subItems.map((subItem) => (
                        <Link
                          className={cn(
                            "flex w-full items-center gap-3 rounded-lg px-4 py-2 text-sm transition-colors",
                            isPathActive(subItem.path)
                              ? "bg-gray-100 text-gray-900"
                              : "text-gray-600 hover:bg-gray-50",
                          )}
                          key={subItem.id}
                          to={subItem.path}
                        >
                          <span>{subItem.label}</span>
                        </Link>
                      ))}
                    </AccordionContent>
                  </AccordionItem>
                );
              }

              return (
                <Link
                  className={`flex w-full items-center justify-between rounded-lg px-4 py-3 transition-colors ${isSelected
                      ? "bg-gray-900 text-white"
                      : "text-gray-700 hover:bg-gray-100"
                    }`}
                  key={item.id}
                  to={item.path ?? "/"}
                >
                  <HStack className="text-body-3" gap={12}>
                    {item.icon}
                    <span>{item.label}</span>
                  </HStack>
                </Link>
              );
            })}
          </Accordion>
        </nav>
      </aside>
    </>
  );
}
