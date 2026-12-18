import React, { useState, useEffect } from "react";
import {
  Home,
  User,
  Settings,
  FileText,
  BarChart3,
  Mail,
  Calendar,
  ShoppingCart,
  Users,
  Bell,
  ChevronLeft,
  ChevronRight,
  Search,
  Database,
  Shield,
  HelpCircle,
  Menu,
  X,
  Video,
  LogOut,
  MapPin,
  Plus,
  Layout,
  Play,
} from "lucide-react";
import {
  HomeOutlinedIcon,
  ArrowForwardIosIcon,
  ArrowBackIosIcon,
  PeopleOutlinedIcon,
  ReceiptOutlinedIcon,
  BarChartOutlinedIcon,
  MapOutlinedIcon,
  GroupsIcon,
  OndemandVideoIcon,
  VideoCallIcon,
  WebIcon,
  QuizIcon,
  WysiwygIcon,
  ManageHistoryIcon,
  SettingsIcon,
  ExitToAppIcon,
} from "./Icon";
import { redirect } from "next/navigation";
interface MenuItemType {
  id: string;
  label: string;
  icon: React.ElementType;
  badge: string | null;
  to: string;
}

interface MenuItemProps {
  item: MenuItemType;
  isCollapsed: boolean;
}

const AdminSidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeItem, setActiveItem] = useState("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isMobile &&
        isMobileMenuOpen &&
        !(event.target as HTMLElement).closest(".sidebar-container")
      ) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobile, isMobileMenuOpen]);

  const menuSections = [
    {
      title: "Main",
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          icon: Home,
          badge: null,
          to: "/Admin/Dashboard",
        },
        {
          id: "invoices",
          label: "Invoices",
          icon: FileText,
          badge: null,
          to: "/Admin/invoices",
        },
        {
          id: "create-course",
          label: "Create Course",
          icon: Video,
          badge: null,
          to: "/Admin/Dashboard/Create.Course",
        },
        {
          id: "courses",
          label: "Courses",
          icon: Play,
          badge: null,
          to: "/Admin/Courses",
        },
      ],
    },
    {
      title: "Management",
      items: [
        {
          id: "users",
          label: "Users",
          icon: Users,
          badge: null,
          to: "/Admin/Users",
        },
        {
          id: "team",
          label: "Manage Team",
          icon: Users,
          badge: null,
          to: "/Admin/team",
        },
        {
          id: "reports",
          label: "Reports",
          icon: FileText,
          badge: null,
          to: "/Admin/reports",
        },
        {
          id: "location",
          label: "Location",
          icon: MapPin,
          badge: null,
          to: "/Admin/location",
        },
      ],
    },
    {
      title: "Analytics",
      items: [
        {
          id: "course-analytics",
          label: "Course Analytics",
          icon: BarChart3,
          badge: null,
          to: "/Admin/Courses-analytics",
        },
        {
          id: "user-analytics",
          label: "Users Analytics",
          icon: BarChart3,
          badge: null,
          to: "/Admin/Users-analytics",
        },
        {
          id: "order-analytics",
          label: "Orders Analytics",
          icon: BarChart3,
          badge: null,
          to: "/Admin/Orders-analytics",
        },
      ],
    },
    {
      title: "Shop",
      items: [
        {
          id: "Shop Dashboard",
          label: "Shop Dashboard",
          icon: ShoppingCart,
          badge: null,
          to: "/Admin/Shop/dashboard",
        },
        {
          id: "Shop",
          label: "Shop",
          icon: ShoppingCart,
          badge: null,
          to: "/Admin/Shop",
        },
        {
          id: "add-item",
          label: "Add Item",
          icon: Plus,
          badge: null,
          to: "/Admin/Shop/add-item",
        },
        {
          id: "orders",
          label: "Orders",
          icon: ShoppingCart,
          badge: null,
          to: "/Admin/Shop/orders",
        },
      ],
    },
    {
      title: "System",
      items: [
        {
          id: "hero",
          label: "Hero",
          icon: Layout,
          badge: null,
          to: "/Admin/Hero",
        },
        {
          id: "quizzes",
          label: "Quizzes",
          icon: HelpCircle,
          badge: null,
          to: "/Admin/F&Q",
        },
        {
          id: "categories",
          label: "Categories",
          icon: Database,
          badge: null,
          to: "/Admin/Categories",
        },
        {
          id: "settings",
          label: "Settings",
          icon: Settings,
          badge: null,
          to: "/Admin/settings",
        },
        {
          id: "logout",
          label: "Logout",
          icon: LogOut,
          badge: null,
          to: "/logout",
        },
      ],
    },
  ];

  const MenuItem: React.FC<MenuItemProps> = ({ item, isCollapsed }) => {
    const Icon = item.icon;
    const isActive = activeItem === item.id;

    return (
      <li className="mb-1">
        <button
          onClick={() => {
            setActiveItem(item.id);
            if (isMobile) setIsMobileMenuOpen(false);
            redirect(item.to);
          }}
          className={`w-full flex items-center px-3 py-2.5 rounded-lg text-left transition-all duration-200 ${
            isActive
              ? "bg-blue-600 text-white shadow-md"
              : "text-gray-300 hover:bg-gray-700 hover:text-white"
          } ${isCollapsed && !isMobile ? "justify-center" : "justify-between"}`}
          title={isCollapsed && !isMobile ? item.label : ""}
        >
          <div className="flex items-center">
            <Icon size={20} className="flex-shrink-0" />
            {(!isCollapsed || isMobile) && (
              <span className="ml-3 font-medium">{item.label}</span>
            )}
          </div>
          {(!isCollapsed || isMobile) && item.badge && (
            <span
              className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                isActive ? "bg-white text-blue-600" : "bg-blue-600 text-white"
              }`}
            >
              {item.badge}
            </span>
          )}
        </button>
      </li>
    );
  };

  const MobileMenuButton = () => (
    <button
      onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      className="md:hidden fixed  top-4 left-4 z-50 p-2 bg-gray-800 text-white rounded-lg shadow-lg hover:bg-gray-700 transition-colors duration-200"
      title="Toggle menu"
    >
      {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
    </button>
  );

  return (
    <>
      <MobileMenuButton />
      {isMobile && isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300" />
      )}
      <div
        className={`sidebar-container ${
          isMobile
            ? `w-full top-0 left-0 z-50 transform transition-transform duration-300 ease-in-out ${
                isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
              } h-full w-80 bg-gray-800 shadow-xl`
            : `h-screen flex bg-gray-800 transition-all duration-300 ease-in-out flex-col ${
                isCollapsed ? "w-16" : "w-[15vw]"
              }`
        } text-white`}
      >
        <div className=" p-4 border-b border-gray-700">
          <div className="flex items-center justify-between ">
            {(!isCollapsed || isMobile) && (
              <div className="flex items-center">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">A</span>
                </div>
                <span className="ml-2 font-semibold text-lg">Admin Panel</span>
              </div>
            )}
            {!isMobile && (
              <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="p-1.5 rounded-lg  hover:bg-gray-700 transition-colors duration-200 cursor-pointer"
                title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {isCollapsed ? (
                  <ChevronRight size={18} />
                ) : (
                  <ChevronLeft size={18} />
                )}
              </button>
            )}
          </div>
        </div>

        <nav className="flex-1  overflow-y-auto p-4">
          {menuSections.map((section, sectionIndex) => (
            <div key={section.title} className={sectionIndex > 0 ? "mt-8" : ""}>
              {(!isCollapsed || isMobile) && (
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">
                  {section.title}
                </h3>
              )}
              {isCollapsed && !isMobile && sectionIndex > 0 && (
                <div className="h-px bg-gray-700 my-4 mx-2"></div>
              )}
              <ul>
                {section.items.map((item) => (
                  <MenuItem
                    key={item.id}
                    item={item}
                    isCollapsed={isCollapsed}
                  />
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-700">
          <div
            className={`flex items-center p-2 rounded-lg hover:bg-gray-700 transition-colors duration-200 cursor-pointer ${
              isCollapsed && !isMobile ? "justify-center" : ""
            }`}
          >
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
              <User size={16} className="text-white" />
            </div>
            {(!isCollapsed || isMobile) && (
              <div className="ml-3 overflow-hidden">
                <p className="text-sm font-medium text-white truncate">
                  John Doe
                </p>
                <p className="text-xs text-gray-400 truncate">
                  john@example.com
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminSidebar;
