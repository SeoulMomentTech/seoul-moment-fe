import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
  type RouteObject,
} from "react-router";

import ArticleAddPage from "@pages/ArticlePage/AddPage";
import ArticleEditPage from "@pages/ArticlePage/EditPage";
import { BrandAddPage } from "@pages/BrandPage/AddPage";
import { BrandEditPage } from "@pages/BrandPage/EditPage";
import { BrandListPage } from "@pages/BrandPage/ListPage";
import { BrandPromotionAddPage } from "@pages/BrandPromotionPage/AddPage";
import { BrandPromotionEditPage } from "@pages/BrandPromotionPage/EditPage";
import { MemberDetailPage } from "@pages/MemberPage/DetailPage";
import { MemberListPage } from "@pages/MemberPage/ListPage";
import NewsAddPage from "@pages/NewsPage/AddPage";
import NewsCategoryPage from "@pages/NewsPage/CategoryPage";
import NewsEditPage from "@pages/NewsPage/EditPage";
import NewsHashtagPage from "@pages/NewsPage/HashtagPage";
import ProductOptionAddPage from "@pages/ProductOptionsPage/AddPage";
import ProductOptionEditPage from "@pages/ProductOptionsPage/EditPage";
import ProductAddPage from "@pages/ProductPage/AddPage";
import ProductEditPage from "@pages/ProductPage/EditPage";
import PromotionAddPage from "@pages/PromotionPage/AddPage";
import PromotionEditPage from "@pages/PromotionPage/EditPage";
import { GlobalErrorBoundary } from "@shared/components/global-errorboundary";
import { Layout } from "@shared/components/layout";
import { PATH } from "@shared/constants/route";
import { useAuthStore } from "@shared/hooks/useAuth";

import ArticlePage from "@pages/ArticlePage";
import { BrandPromotionPage } from "@pages/BrandPromotionPage";
import { HomeBannersPage } from "@pages/HomeBannerPage";
import HomePage from "@pages/HomePage";
import LoginPage from "@pages/LoginPage";
import { LogisticsPage } from "@pages/LogisticsPage";
import { LogisticsSettingPage } from "@pages/LogisticsSettingPage";
import NewsPage from "@pages/NewsPage";
import { OrderListPage } from "@pages/OrderPage";
import { ProductBannerPage } from "@pages/ProductBannerPage";
import ProductCategoriesPage from "@pages/ProductCategoriesPage";
import {
  ProductMasterAddPage,
  ProductMasterEditPage,
  ProductMasterListPage,
} from "@pages/ProductMasterPage";
import ProductOptionsPage from "@pages/ProductOptionsPage";
import ProductsPage from "@pages/ProductPage";
import ProductSubCategoriesPage from "@pages/ProductSubCategoriesPage";
import PromotionPage from "@pages/PromotionPage";
import { RefundListPage } from "@pages/RefundPage";
import { ShipmentListPage } from "@pages/ShipmentPage";
import { ShippingPolicyPage } from "@pages/ShippingPolicyPage";
import SignUpPage from "@pages/SignUpPage";
import UserPage from "@pages/UserPage";

const PublicRoute = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (isAuthenticated) {
    return <Navigate replace to={PATH.INDEX} />;
  }

  return <Outlet />;
};

const publicRoutes: RouteObject[] = [
  {
    element: <PublicRoute />,
    children: [
      {
        path: PATH.LOGIN,
        element: <LoginPage />,
      },
      {
        path: PATH.SIGNUP,
        element: <SignUpPage />,
      },
    ],
  },
];

const PrivateRoute = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Navigate replace to={PATH.LOGIN} />;
  }

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
};

const privateRoutes: RouteObject[] = [
  {
    element: (
      <GlobalErrorBoundary>
        <PrivateRoute />
      </GlobalErrorBoundary>
    ),
    children: [
      {
        path: PATH.INDEX,
        element: <HomePage />,
      },
      {
        path: PATH.ORDERS,
        element: <OrderListPage />,
      },
      {
        path: PATH.SHIPMENTS,
        element: <ShipmentListPage />,
      },
      {
        path: PATH.REFUNDS,
        element: <RefundListPage />,
      },
      {
        path: PATH.LOGISTICS,
        element: <LogisticsPage />,
      },
      {
        path: PATH.SHIPPING_POLICY,
        element: <ShippingPolicyPage />,
      },
      {
        path: PATH.LOGISTICS_SETTING,
        element: <LogisticsSettingPage />,
      },
      {
        path: PATH.PRODUCTS,
        element: <ProductsPage />,
      },
      {
        path: PATH.PRODUCT_ADD,
        element: <ProductAddPage />,
      },
      {
        path: PATH.PRODUCT_EDIT,
        element: <ProductEditPage />,
      },
      {
        path: PATH.PRODUCT_MASTER,
        element: <ProductMasterListPage />,
      },
      {
        path: PATH.PRODUCT_MASTER_ADD,
        element: <ProductMasterAddPage />,
      },
      {
        path: PATH.PRODUCT_MASTER_EDIT,
        element: <ProductMasterEditPage />,
      },
      {
        path: PATH.PRODUCT_CATEGORIES,
        element: <ProductCategoriesPage />,
      },
      {
        path: PATH.PRODUCT_SUB_CATEGORIES,
        element: <ProductSubCategoriesPage />,
      },
      {
        path: PATH.PRODUCT_OPTIONS,
        element: <ProductOptionsPage />,
      },
      {
        path: PATH.PRODUCT_OPTIONS_ADD,
        element: <ProductOptionAddPage />,
      },
      {
        path: PATH.PRODUCT_OPTIONS_EDIT,
        element: <ProductOptionEditPage />,
      },
      {
        path: PATH.HOME_BANNER,
        element: <HomeBannersPage />,
      },
      {
        path: PATH.PRODUCT_BANNER,
        element: <ProductBannerPage />,
      },
      {
        path: PATH.ARTICLE,
        element: <ArticlePage />,
      },
      {
        path: PATH.ARTICLE_ADD,
        element: <ArticleAddPage />,
      },
      {
        path: PATH.ARTICLE_EDIT,
        element: <ArticleEditPage />,
      },
      {
        path: PATH.NEWS,
        element: <NewsPage />,
      },
      {
        path: PATH.NEWS_ADD,
        element: <NewsAddPage />,
      },
      {
        path: PATH.NEWS_EDIT,
        element: <NewsEditPage />,
      },
      {
        path: PATH.NEWS_CATEGORY,
        element: <NewsCategoryPage />,
      },
      {
        path: PATH.NEWS_HASHTAG,
        element: <NewsHashtagPage />,
      },
      {
        path: PATH.BRAND,
        element: <BrandListPage />,
      },
      {
        path: PATH.BRAND_ADD,
        element: <BrandAddPage />,
      },
      {
        path: PATH.BRAND_EDIT,
        element: <BrandEditPage />,
      },
      {
        path: PATH.BRAND_PROMOTION,
        element: <BrandPromotionPage />,
      },
      {
        path: PATH.BRAND_PROMOTION_ADD,
        element: <BrandPromotionAddPage />,
      },
      {
        path: PATH.BRAND_PROMOTION_EDIT,
        element: <BrandPromotionEditPage />,
      },
      {
        path: PATH.MEMBERS,
        element: <MemberListPage />,
      },
      {
        path: PATH.MEMBER_DETAIL,
        element: <MemberDetailPage />,
      },
      {
        path: PATH.ADMIN_ROLES,
        element: <UserPage />,
      },
      {
        path: PATH.PROMOTION,
        element: <PromotionPage />,
      },
      {
        path: PATH.PROMOTION_ADD,
        element: <PromotionAddPage />,
      },
      {
        path: PATH.PROMOTION_EDIT,
        element: <PromotionEditPage />,
      },
    ],
  },
];

const router = createBrowserRouter([
  ...publicRoutes,
  ...privateRoutes,
  {
    path: "*",
    element: <Navigate replace to={PATH.INDEX} />,
  },
]);

const Router = () => {
  return <RouterProvider router={router} />;
};

export default Router;
