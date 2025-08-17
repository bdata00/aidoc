import { Link, useLocation } from "wouter";
import { useState } from "react";
import { 
  Building, ChartPie, Map, Users, FileText, 
  CheckSquare, Radio, Newspaper, TrendingUp, 
  FileBarChart, Menu, BarChart3, Bot, AlertTriangle, Settings, ChevronDown, ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import thacoLogo from "@assets/logo-6-3.png";
import { Button } from "@/components/ui/button";

const navigationItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: BarChart3,
    active: false,
  },
  {
    title: "AI Agent",
    href: "/ai-agent",
    icon: Bot,
    active: false,
  },
  {
    title: "Quản lý Dữ liệu Truyền thông",
    href: "/media",
    icon: Newspaper,
    active: true,
  },
  {
    title: "Quy trình Phê duyệt",
    href: "/approval",
    icon: CheckSquare,
    active: false,
  },
  {
    section: "Kênh Truyền thông",
    items: [
      {
        title: "Facebook",
        href: "/channels/facebook",
        icon: Radio,
      },
      {
        title: "YouTube",
        href: "/channels/youtube", 
        icon: Radio,
      },
      {
        title: "Website",
        href: "/channels/website",
        icon: Radio,
      },
    ]
  },
  {
    section: "Thu thập & Cảnh báo",
    items: [
      {
        title: "Monitoring",
        href: "/monitoring",
        icon: AlertTriangle,
      },
      {
        title: "Alerts",
        href: "/alerts",
        icon: AlertTriangle,
      },
    ]
  },
  {
    title: "Nguồn Nội dung",
    href: "/content-sources",
    icon: FileText,
    active: false,
  },
  {
    section: "Quản lý Hệ thống",
    items: [
      {
        title: "Người dùng",
        href: "/users",
        icon: Users,
      },
      {
        title: "Cài đặt",
        href: "/settings",
        icon: Settings,
      },
    ]
  },
];

interface SidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function Sidebar({ collapsed = false, onToggleCollapse }: SidebarProps) {
  const [location] = useLocation();
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['Kênh Truyền thông', 'Thu thập & Cảnh báo', 'Quản lý Hệ thống']));

  const toggleSection = (sectionName: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionName)) {
      newExpanded.delete(sectionName);
    } else {
      newExpanded.add(sectionName);
    }
    setExpandedSections(newExpanded);
  };

  return (
    <div className="hidden md:flex md:flex-shrink-0">
      <div className={cn("flex flex-col transition-all duration-300", collapsed ? "w-16" : "w-64")}>
        <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto bg-white border-r border-gray-200">
          {/* Logo and Toggle */}
          <div className="flex items-center justify-between flex-shrink-0 px-4 mb-8">
            {!collapsed && (
              <div className="flex items-center gap-2">
                <img 
                  src={thacoLogo} 
                  alt="THACO Logo" 
                  className="h-4 w-auto"
                />
                <div className="flex flex-col">
                  <div className="text-sm font-bold text-gray-800">
                    THACO GROUP
                  </div>
                  <div className="text-xs text-gray-600">
                    Trung tâm Thông tin
                  </div>
                </div>
              </div>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggleCollapse}
              className={cn("h-8 w-8 p-0", collapsed && "mx-auto")}
            >
              <Menu className="h-4 w-4" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-2 space-y-1">
            {navigationItems.map((item, index) => {
              if ('section' in item) {
                const isExpanded = expandedSections.has(item.section);
                return (
                  <div key={index} className="space-y-1">
                    {!collapsed && (
                      <button
                        onClick={() => toggleSection(item.section)}
                        className="w-full flex items-center justify-between text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 py-2 hover:text-gray-600 transition-colors"
                      >
                        <span className="truncate">{item.section}</span>
                        {isExpanded ? (
                          <ChevronDown className="h-3 w-3 flex-shrink-0" />
                        ) : (
                          <ChevronRight className="h-3 w-3 flex-shrink-0" />
                        )}
                      </button>
                    )}
                    {isExpanded && item.items?.map((subItem: any) => {
                      const Icon = subItem.icon;
                      const isActive = location === subItem.href;
                      
                      return (
                        <Link
                          key={subItem.href}
                          href={subItem.href}
                          className={cn(
                            "group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ml-4",
                            isActive
                              ? "bg-thaco-blue text-white"
                              : "text-gray-700 hover:bg-gray-50",
                            collapsed && "justify-center ml-0"
                          )}
                          title={collapsed ? subItem.title : undefined}
                        >
                          <Icon 
                            className={cn(
                              collapsed ? "mx-auto" : "mr-3",
                              isActive ? "text-white" : "text-gray-400"
                            )} 
                            size={16}
                          />
                          {!collapsed && (
                            <span className="truncate">{subItem.title}</span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                );
              } else {
                const Icon = item.icon;
                const isActive = location === item.href;
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors",
                      isActive
                        ? "bg-thaco-blue text-white"
                        : "text-gray-700 hover:bg-gray-50",
                      collapsed && "justify-center"
                    )}
                    title={collapsed ? item.title : undefined}
                  >
                    <Icon 
                      className={cn(
                        collapsed ? "mx-auto" : "mr-3",
                        isActive ? "text-white" : "text-gray-400"
                      )} 
                      size={16}
                    />
                    {!collapsed && (
                      <span className="truncate">{item.title}</span>
                    )}
                  </Link>
                );
              }
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
