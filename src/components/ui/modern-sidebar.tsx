import React, { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';
import {
  Upload,
  MessageSquare,
  Database,
  Search,
  Image,
  BarChart3,
  Activity,
  Brain,
  X,
  Menu,
  ChevronRight,
  Zap,
  Settings,
  HelpCircle,
  Home,
  Layers,
  Cpu,
  HardDrive,
  Eye,
  Clock,
  Users,
  Shield,
  Globe
} from 'lucide-react';

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  color: string;
  badge?: string | number;
  description?: string;
  category?: string;
}

interface ModernSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  selectedTab: string;
  onTabChange: (tab: string) => void;
  documents: any[];
  capabilities: any;
  className?: string;
}

const ModernSidebar: React.FC<ModernSidebarProps> = ({
  isOpen,
  onToggle,
  selectedTab,
  onTabChange,
  documents,
  capabilities,
  className
}) => {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const sidebarItems: SidebarItem[] = [
    {
      id: 'upload',
      label: 'Upload',
      icon: Upload,
      color: 'from-orange-500 to-red-500',
      description: 'Télécharger des documents',
      category: 'Gestion'
    },
    {
      id: 'questions',
      label: 'Questions IA',
      icon: MessageSquare,
      color: 'from-blue-500 to-cyan-500',
      description: 'Poser des questions intelligentes',
      category: 'Intelligence'
    },
    {
      id: 'documents',
      label: 'Documents',
      icon: Database,
      color: 'from-purple-500 to-pink-500',
      badge: documents.length,
      description: 'Gérer la base de données',
      category: 'Gestion'
    },
    {
      id: 'search',
      label: 'Recherche',
      icon: Search,
      color: 'from-green-500 to-emerald-500',
      description: 'Recherche textuelle avancée',
      category: 'Recherche'
    },
    {
      id: 'image',
      label: 'Vision IA',
      icon: Image,
      color: 'from-indigo-500 to-purple-500',
      description: 'Analyse d\'images intelligente',
      category: 'Intelligence'
    },
    {
      id: 'metrics',
      label: 'Analytics',
      icon: BarChart3,
      color: 'from-yellow-500 to-orange-500',
      description: 'Métriques et statistiques',
      category: 'Monitoring'
    },
    {
      id: 'monitoring',
      label: 'Monitoring',
      icon: Activity,
      color: 'from-red-500 to-pink-500',
      description: 'Surveillance système',
      category: 'Monitoring'
    }
  ];

  const systemStats = [
    {
      label: 'Status',
      value: 'En ligne',
      icon: Zap,
      color: 'text-green-500',
      bgColor: 'bg-green-100'
    },
    {
      label: 'Documents',
      value: documents.length.toString(),
      icon: Database,
      color: 'text-blue-500',
      bgColor: 'bg-blue-100'
    },
    {
      label: 'Multimodal',
      value: capabilities?.multimodal_enabled ? 'Activé' : 'Désactivé',
      icon: Eye,
      color: capabilities?.multimodal_enabled ? 'text-green-500' : 'text-red-500',
      bgColor: capabilities?.multimodal_enabled ? 'bg-green-100' : 'bg-red-100'
    },
    {
      label: 'Modèles',
      value: capabilities ? Object.keys(capabilities.models_status || {}).length.toString() : '0',
      icon: Brain,
      color: 'text-purple-500',
      bgColor: 'bg-purple-100'
    }
  ];

  const handleItemClick = (itemId: string) => {
    onTabChange(itemId);
    if (window.innerWidth < 1024) {
      onToggle();
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-all duration-300"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 transform transition-all duration-300 ease-in-out flex flex-col",
          isOpen ? "translate-x-0" : "-translate-x-full",
          isCollapsed ? "w-20" : "w-80",
          "bg-white/95 backdrop-blur-xl shadow-2xl border-r border-gray-200/50",
          "lg:translate-x-0",
          className
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200/50 bg-gradient-to-r from-blue-50 to-purple-50 flex-shrink-0">
          <div className={cn("flex items-center space-x-3 transition-all duration-300", isCollapsed && "justify-center")}>
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  RAG AI
                </span>
                <span className="text-xs text-gray-500 font-medium">Intelligence Multimodale</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            {!isCollapsed && (
              <button
                onClick={() => setIsCollapsed(true)}
                className="hidden lg:flex p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all duration-200"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
            
            <button
              onClick={onToggle}
              className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all duration-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Collapsed Expand Button */}
        {isCollapsed && (
          <div className="p-4 border-b border-gray-200/50 flex-shrink-0">
            <button
              onClick={() => setIsCollapsed(false)}
              className="w-full p-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <Menu className="h-5 w-5 mx-auto" />
            </button>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-6 px-4 min-h-0">
          {!isCollapsed && (
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">
                Navigation Principale
              </h3>
            </div>
          )}
          
          <div className="space-y-2">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = selectedTab === item.id;
              const isHovered = hoveredItem === item.id;
              
              return (
                <div key={item.id} className="relative">
                  <button
                    onClick={() => handleItemClick(item.id)}
                    onMouseEnter={() => setHoveredItem(item.id)}
                    onMouseLeave={() => setHoveredItem(null)}
                    className={cn(
                      "w-full flex items-center text-left rounded-xl transition-all duration-300 group relative overflow-hidden",
                      isCollapsed ? "p-3 justify-center" : "px-4 py-3",
                      isActive
                        ? "bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-200/50 shadow-lg transform scale-[1.02]"
                        : "hover:bg-gray-50 hover:shadow-md hover:transform hover:scale-[1.01]"
                    )}
                  >
                    {/* Active Indicator */}
                    {isActive && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 to-purple-500 rounded-r-full" />
                    )}
                    
                    {/* Icon Container */}
                    <div className={cn(
                      "relative flex items-center justify-center rounded-lg transition-all duration-300",
                      isCollapsed ? "w-8 h-8" : "w-10 h-10 mr-3",
                      isActive || isHovered
                        ? `bg-gradient-to-br ${item.color} shadow-lg`
                        : "bg-gray-100"
                    )}>
                      <Icon className={cn(
                        "transition-all duration-300",
                        isCollapsed ? "h-4 w-4" : "h-5 w-5",
                        isActive || isHovered ? "text-white" : "text-gray-600"
                      )} />
                      
                      {/* Glow Effect */}
                      {(isActive || isHovered) && (
                        <div className={cn(
                          "absolute inset-0 rounded-lg bg-gradient-to-br opacity-20 blur-sm",
                          item.color
                        )} />
                      )}
                    </div>
                    
                    {!isCollapsed && (
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className={cn(
                            "font-medium transition-all duration-300",
                            isActive ? "text-gray-900" : "text-gray-700 group-hover:text-gray-900"
                          )}>
                            {item.label}
                          </span>
                          
                          {item.badge && (
                            <span className={cn(
                              "px-2 py-1 text-xs font-bold rounded-full transition-all duration-300",
                              isActive
                                ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                                : "bg-gray-200 text-gray-600 group-hover:bg-gray-300"
                            )}>
                              {item.badge}
                            </span>
                          )}
                        </div>
                        
                        {item.description && (
                          <p className="text-xs text-gray-500 mt-1 group-hover:text-gray-600 transition-colors duration-300">
                            {item.description}
                          </p>
                        )}
                      </div>
                    )}
                    
                    {/* Hover Effect */}
                    {isHovered && !isActive && (
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-xl" />
                    )}
                  </button>
                  
                  {/* Tooltip for Collapsed Mode */}
                  {isCollapsed && isHovered && (
                    <div className="absolute left-full top-1/2 transform -translate-y-1/2 ml-2 z-50">
                      <div className="bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium shadow-xl border border-gray-700">
                        {item.label}
                        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1 w-2 h-2 bg-gray-900 rotate-45" />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        {/* System Stats */}
        {!isCollapsed && (
          <div className="border-t border-gray-200/50 p-4 bg-gradient-to-r from-gray-50 to-blue-50 flex-shrink-0">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
              État du Système
            </h3>
            
            <div className="space-y-3">
              {systemStats.map((stat, index) => {
                const StatIcon = stat.icon;
                return (
                  <div key={index} className="flex items-center justify-between group">
                    <div className="flex items-center space-x-3">
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300",
                        stat.bgColor,
                        "group-hover:scale-110"
                      )}>
                        <StatIcon className={cn("h-4 w-4", stat.color)} />
                      </div>
                      <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors duration-300">
                        {stat.label}
                      </span>
                    </div>
                    
                    <span className={cn(
                      "text-sm font-semibold transition-all duration-300",
                      stat.color,
                      "group-hover:scale-105"
                    )}>
                      {stat.value}
                    </span>
                  </div>
                );
              })}
            </div>
            
            {/* Quick Actions */}
            <div className="mt-6 pt-4 border-t border-gray-200/50">
              <div className="grid grid-cols-2 gap-2">
                <button className="p-2 rounded-lg bg-white border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group">
                  <Settings className="h-4 w-4 text-gray-500 group-hover:text-blue-500 mx-auto" />
                </button>
                <button className="p-2 rounded-lg bg-white border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 group">
                  <HelpCircle className="h-4 w-4 text-gray-500 group-hover:text-purple-500 mx-auto" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ModernSidebar;