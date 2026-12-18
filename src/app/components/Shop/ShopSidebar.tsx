// "use client";

// import React, { FC, useState, useCallback } from "react";
// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import {
//   HiOutlineHome,
//   HiOutlineShoppingBag,
//   HiOutlineShoppingCart,
//   HiOutlineClipboardList,
//   HiOutlineHeart,
//   HiOutlineLocationMarker,
//   HiOutlineUser,
//   HiOutlineX,
//   HiOutlineChevronDown,
//   HiOutlineChevronRight,
//   HiOutlineTag,
//   HiOutlineCube,
//   HiOutlineTruck,
//   HiOutlineCollection,
//   HiOutlineCreditCard,
// } from "react-icons/hi";
// import { useSelector } from "react-redux";
// import { useGetCartQuery } from "@/redux/features/shop/shopApi";

// type Props = {
//   sidebarOpen: boolean;
//   setSidebarOpen: (open: boolean) => void;
// };

// interface NavItem {
//   name: string;
//   href: string;
//   icon: any;
//   requireAuth?: boolean;
//   count?: number;
//   badge?: string;
// }

// interface NavSection {
//   id: string;
//   title: string;
//   items: NavItem[];
// }

// const ShopSidebar: FC<Props> = ({ sidebarOpen, setSidebarOpen }) => {
//   const pathname = usePathname();
//   const { user } = useSelector((state: any) => state.auth);
//   const { data: cartData } = useGetCartQuery({}, { skip: !user });
  
//   const [expandedSections, setExpandedSections] = useState<Set<string>>(
//     new Set(["shop", "account"])
//   );

//   const cartCount = cartData?.cart?.length || 0;

//   const navigationSections: NavSection[] = [
//     {
//       id: "shop",
//       title: "Shop",
//       items: [
//         { name: "Home", href: "/", icon: HiOutlineHome },
//         { name: "All Products", href: "/Shop/products", icon: HiOutlineShoppingBag },
//         { 
//           name: "Cart", 
//           href: "/Shop/cart", 
//           icon: HiOutlineShoppingCart,
//           count: cartCount,
//           requireAuth: true,
//         },
//         {
//           name: "Checkout",
//           href: "/Shop/checkout",
//           icon: HiOutlineCreditCard,
//           requireAuth: true,
//         },
//       ],
//     },
//     {
//       id: "categories",
//       title: "Categories",
//       items: [
//         { name: "All Items", href: "/Shop/products", icon: HiOutlineCollection },
//         { name: "Geography", href: "/Shop/category/geography", icon: HiOutlineCube },
//         { name: "Science", href: "/Shop/category/science", icon: HiOutlineCube },
//         { name: "Mathematics", href: "/Shop/category/math", icon: HiOutlineCube },
//         { name: "History", href: "/Shop/category/history", icon: HiOutlineCube },
//         { name: "Deals & Offers", href: "/Shop/deals", icon: HiOutlineTag },
//       ],
//     },
//     {
//       id: "account",
//       title: "My Account",
//       items: [
//         {
//           name: "My Orders",
//           href: "/Shop/orders",
//           icon: HiOutlineClipboardList,
//           requireAuth: true,
//         },
//         {
//           name: "Order Tracking",
//           href: "/Shop/tracking",
//           icon: HiOutlineTruck,
//           requireAuth: true,
//         },
//         {
//           name: "Wishlist",
//           href: "/Shop/wishlist",
//           icon: HiOutlineHeart,
//           requireAuth: true,
//         },
//         {
//           name: "Addresses",
//           href: "/Shop/addresses",
//           icon: HiOutlineLocationMarker,
//           requireAuth: true,
//         },
//         {
//           name: "Profile",
//           href: "/profile",
//           icon: HiOutlineUser,
//           requireAuth: true,
//         },
//       ],
//     },
//   ];

//   const toggleSection = useCallback((sectionId: string) => {
//     setExpandedSections((prev) => {
//       const newSet = new Set(prev);
//       if (newSet.has(sectionId)) {
//         newSet.delete(sectionId);
//       } else {
//         newSet.add(sectionId);
//       }
//       return newSet;
//     });
//   }, []);

//   const isActive = (href: string) => {
//     return pathname === href;
//   };

//   const NavLink: FC<{ item: NavItem }> = ({ item }) => {
//     const Icon = item.icon;
//     const active = isActive(item.href);

//     if (item.requireAuth && !user) {
//       return null;
//     }

//     return (
//       <Link
//         href={item.href}
//         onClick={() => setSidebarOpen(false)}
//         className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
//           active
//             ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium"
//             : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
//         }`}
//       >
//         <div className="flex items-center gap-3">
//           <Icon size={18} className={active ? "text-blue-600 dark:text-blue-400" : ""} />
//           <span>{item.name}</span>
//         </div>
//         {item.count !== undefined && item.count > 0 && (
//           <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-500 text-white">
//             {item.count}
//           </span>
//         )}
//         {item.badge && (
//           <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-red-500 text-white">
//             {item.badge}
//           </span>
//         )}
//       </Link>
//     );
//   };

//   const sidebarContent = (
//     <div className="flex flex-col h-full">
//       {/* Header */}
//       <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
//         <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
//           🛒 Shop Menu
//         </h2>
//         <button
//           onClick={() => setSidebarOpen(false)}
//           className="md:hidden p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
//           aria-label="Close sidebar"
//         >
//           <HiOutlineX size={20} className="text-gray-700 dark:text-gray-300" />
//         </button>
//       </div>

//       {/* Navigation Sections */}
//       <nav className="flex-1 overflow-y-auto p-4 space-y-4">
//         {navigationSections.map((section) => {
//           const isExpanded = expandedSections.has(section.id);
//           const visibleItems = section.items.filter(
//             (item) => !item.requireAuth || user
//           );

//           // Don't show section if all items require auth and user is not logged in
//           if (visibleItems.length === 0) return null;

//           return (
//             <div
//               key={section.id}
//               className="border-b border-gray-200 dark:border-gray-700 pb-4 last:border-b-0"
//             >
//               {/* Section Header */}
//               <button
//                 onClick={() => toggleSection(section.id)}
//                 className="flex items-center justify-between w-full text-left group mb-3"
//               >
//                 <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
//                   {section.title}
//                 </span>
//                 {isExpanded ? (
//                   <HiOutlineChevronDown
//                     size={16}
//                     className="text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors"
//                   />
//                 ) : (
//                   <HiOutlineChevronRight
//                     size={16}
//                     className="text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors"
//                   />
//                 )}
//               </button>

//               {/* Section Items */}
//               {isExpanded && (
//                 <div className="space-y-1">
//                   {visibleItems.map((item) => (
//                     <NavLink key={item.name} item={item} />
//                   ))}
//                 </div>
//               )}
//             </div>
//           );
//         })}
//       </nav>

//       {/* Footer - User Info or Login Prompt */}
//       <div className="p-4 border-t border-gray-200 dark:border-gray-700">
//         {user ? (
//           <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
//             <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold flex-shrink-0">
//               {user.name?.charAt(0).toUpperCase() || "U"}
//             </div>
//             <div className="flex-1 min-w-0">
//               <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
//                 {user.name || "User"}
//               </p>
//               <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
//                 {user.email || ""}
//               </p>
//             </div>
//           </div>
//         ) : (
//           <Link
//             href="/login"
//             className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
//             onClick={() => setSidebarOpen(false)}
//           >
//             <HiOutlineUser size={18} />
//             <span>Sign In</span>
//           </Link>
//         )}
//       </div>
//     </div>
//   );

//   // Mobile sidebar with overlay
//   return (
//     <>
//       {/* Overlay */}
//       {sidebarOpen && (
//         <div
//           className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
//           onClick={() => setSidebarOpen(false)}
//         />
//       )}

//       {/* Sidebar */}
//       <aside
//         className={`fixed top-0 left-0 h-screen w-80 bg-white dark:bg-gray-900 shadow-2xl z-50 transform transition-transform duration-300 md:sticky md:top-[73px] md:h-[calc(100vh-73px)] md:w-64 lg:w-72 md:shadow-none md:border-r md:border-gray-200 md:dark:border-gray-800 ${
//           sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
//         }`}
//       >
//         {sidebarContent}
//       </aside>
//     </>
//   );
// };

// export default ShopSidebar;

"use client";

import React, { FC, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HiOutlineHome,
  HiOutlineShoppingBag,
  HiOutlineShoppingCart,
  HiOutlineClipboardList,
  HiOutlineHeart,
  HiOutlineLocationMarker,
  HiOutlineUser,
  HiOutlineX,
  HiOutlineChevronDown,
  HiOutlineTag,
  HiOutlineCube,
  HiOutlineTruck,
  HiOutlineCollection,
  HiOutlineCreditCard,
  HiOutlineArrowLeft,
} from "react-icons/hi";
import { useSelector } from "react-redux";
import { useGetCartQuery } from "@/redux/features/shop/shopApi";
import ThemeSwitcher from "@/app/utils/ThemeSwitcher";

type Props = {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
};

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  requireAuth?: boolean;
  count?: number;
  badge?: string;
}

interface NavSection {
  id: string;
  title: string;
  items: NavItem[];
}

const ShopSidebar: FC<Props> = ({ sidebarOpen, setSidebarOpen }) => {
  const pathname = usePathname();
  const { user } = useSelector((state: any) => state.auth);
  const { data: cartData } = useGetCartQuery({}, { skip: !user });

  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(["shop", "categories", "account"])
  );

  const cartCount = cartData?.cart?.length || 0;

  const navigationSections: NavSection[] = [
    {
      id: "shop",
      title: "Storefront",
      items: [
        { name: "Shop Home", href: "/Shop", icon: HiOutlineHome },
        { name: "All Products", href: "/Shop/products", icon: HiOutlineShoppingBag },
        {
          name: "Cart",
          href: "/Shop/cart",
          icon: HiOutlineShoppingCart,
          count: cartCount,
          requireAuth: true,
        },
        {
          name: "Checkout",
          href: "/Shop/checkout",
          icon: HiOutlineCreditCard,
          requireAuth: true,
        },
      ],
    },
    {
      id: "categories",
      title: "Categories",
      items: [
        { name: "All Items", href: "/Shop/products", icon: HiOutlineCollection },
        { name: "Geography", href: "/Shop/category/geography", icon: HiOutlineCube },
        { name: "Science", href: "/Shop/category/science", icon: HiOutlineCube },
        { name: "Mathematics", href: "/Shop/category/math", icon: HiOutlineCube },
        { name: "History", href: "/Shop/category/history", icon: HiOutlineCube },
        { name: "Deals & Offers", href: "/Shop/deals", icon: HiOutlineTag, badge: "Hot" },
      ],
    },
    {
      id: "account",
      title: "Account",
      items: [
        {
          name: "My Orders",
          href: "/Shop/orders",
          icon: HiOutlineClipboardList,
          requireAuth: true,
        },
        {
          name: "Order Tracking",
          href: "/Shop/tracking",
          icon: HiOutlineTruck,
          requireAuth: true,
        },
        {
          name: "Wishlist",
          href: "/Shop/wishlist",
          icon: HiOutlineHeart,
          requireAuth: true,
        },
        {
          name: "Addresses",
          href: "/Shop/addresses",
          icon: HiOutlineLocationMarker,
          requireAuth: true,
        },
        {
          name: "Profile",
          href: "/profile",
          icon: HiOutlineUser,
          requireAuth: true,
        },
      ],
    },
  ];

  const toggleSection = useCallback((sectionId: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  }, []);





const isActive = (href: string) => {
    if (!pathname) return false;
    if (href === "/Shop") return pathname === "/Shop";
    if (href === "/Shop/orders") {
      return pathname === "/Shop/orders" || pathname.startsWith("/Shop/order/");
    }
    if (href === "/Shop/products") {
      return pathname === "/Shop/products" || pathname.startsWith("/Shop/product/");
    }
    return pathname === href;
  };



  const NavLink: FC<{ item: NavItem }> = ({ item }) => {
    const Icon = item.icon;
    const active = isActive(item.href);

    if (item.requireAuth && !user) return null;

    return (
      <Link
        href={item.href}
        onClick={() => setSidebarOpen(false)}
        className={`group flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-all ${
          active
            ? "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium"
            : "text-gray-600 dark:text-gray-400 hover:bg-gray-100/80 dark:hover:bg-gray-800/60 hover:text-gray-900 dark:hover:text-gray-100"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Icon
            className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${
              active
                ? "text-blue-600 dark:text-blue-400"
                : "text-gray-400 dark:text-gray-500 group-hover:text-gray-700 dark:group-hover:text-gray-300"
            }`}
          />
          <span className="truncate">{item.name}</span>
        </div>

        {item.count !== undefined && item.count > 0 && (
          <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-blue-600 text-white">
            {item.count}
          </span>
        )}
        {item.badge && (
          <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400">
            {item.badge}
          </span>
        )}
      </Link>
    );
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 md:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 h-screen w-72 bg-white/95 dark:bg-gray-950/95 backdrop-blur-md z-50 transform transition-transform duration-300 ease-out md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:w-64 md:bg-white/60 md:dark:bg-gray-950/60 md:border-r md:border-gray-200/70 md:dark:border-gray-800/70 ${
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Mobile Header */}
          <div className="flex md:hidden items-center justify-between px-4 h-16 border-b border-gray-200/70 dark:border-gray-800/70">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <HiOutlineShoppingBag className="w-4 h-4" />
              </div>
              <span className="font-semibold text-gray-900 dark:text-white">
                Shop Menu
              </span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Close sidebar"
            >
              <HiOutlineX className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Sections */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
            {navigationSections.map((section) => {
              const isExpanded = expandedSections.has(section.id);
              const visibleItems = section.items.filter(
                (item) => !item.requireAuth || user
              );

              if (visibleItems.length === 0) return null;

              return (
                <div key={section.id}>
                  <button
                    onClick={() => toggleSection(section.id)}
                    className="flex items-center justify-between w-full px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <span>{section.title}</span>
                    <HiOutlineChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isExpanded ? "rotate-0" : "-rotate-90"
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="space-y-0.5">
                      {visibleItems.map((item) => (
                        <NavLink key={`${section.id}-${item.name}`} item={item} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-3 border-t border-gray-200/70 dark:border-gray-800/70 space-y-2">
            {/* Mobile Theme Switcher */}
            <div className="flex sm:hidden items-center justify-between px-3 py-2 rounded-xl bg-gray-100/70 dark:bg-gray-900/70">
              <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                Appearance
              </span>
              <ThemeSwitcher />
            </div>

            {/* Back to Academy */}
            <Link
              href="/"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/60 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <HiOutlineArrowLeft className="w-4 h-4" />
              <span>Back to Brightminds Academy</span>
            </Link>

            {/* User Card or Sign In */}
            {user ? (
              <Link
                href="/profile"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-100/70 dark:bg-gray-900/70 hover:bg-gray-100 dark:hover:bg-gray-800/80 transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {user.name || "User"}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {user.email || ""}
                  </p>
                </div>
              </Link>
            ) : (
              <Link
                href="/login"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition-colors"
              >
                <HiOutlineUser className="w-4 h-4" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

export default ShopSidebar;