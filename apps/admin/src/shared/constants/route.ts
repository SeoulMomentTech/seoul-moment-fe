export const PATH = {
  INDEX: "/",
  LOGIN: "/login",
  SIGNUP: "/signup",
  // Product
  PRODUCTS: "/products",
  PRODUCT_ADD: "/products/add",
  PRODUCT_EDIT: "/products/edit/:id",
  PRODUCT_CATEGORIES: "/products/categories",
  PRODUCT_SUB_CATEGORIES: "/products/sub-categories",
  PRODUCT_MASTER: "/products/master",
  PRODUCT_MASTER_ADD: "/products/master/add",
  PRODUCT_MASTER_EDIT: "/products/master/edit/:id",
  PRODUCT_LIST: "/products/list",
  PRODUCT_OPTIONS: "/products/options",
  PRODUCT_OPTIONS_ADD: "/products/options/add",
  PRODUCT_OPTIONS_EDIT: "/products/options/edit/:id",
  // Order
  ORDERS: "/orders",
  SHIPMENTS: "/shipments",
  REFUNDS: "/refunds",
  LOGISTICS: "/logistics",

  // Settings
  SHIPPING_POLICY: "/settings/shipping",
  LOGISTICS_SETTING: "/settings/logistics",
  ADMIN_ROLES: "/settings/admins",

  // Banner
  HOME_BANNER: "/banner/home",
  PRODUCT_BANNER: "/banner/product",

  // News
  NEWS: "/news",
  NEWS_ADD: "/news/add",
  NEWS_EDIT: "/news/edit/:id",
  NEWS_CATEGORY: "/news/category",
  NEWS_HASHTAG: "/news/hashtag",

  // Article
  ARTICLE: "/article",
  ARTICLE_ADD: "/article/add",
  ARTICLE_EDIT: "/article/edit/:id",

  // Brand
  BRAND: "/brand",
  BRAND_ADD: "/brand/add",
  BRAND_EDIT: "/brand/edit/:id",
  BRAND_PROMOTION: "/brand/promotion",
  BRAND_PROMOTION_ADD: "/brand/promotion/add",
  BRAND_PROMOTION_EDIT: "/brand/promotion/edit/:id",

  // Member (서비스 회원 — 관리자 계정은 ADMIN_ROLES 라 다른 도메인이다)
  MEMBERS: "/members",
  MEMBER_DETAIL: "/members/:memberId",

  // Promotion
  PROMOTION: "/promotion",
  PROMOTION_ADD: "/promotion/add",
  PROMOTION_EDIT: "/promotion/edit/:id",
} as const;
