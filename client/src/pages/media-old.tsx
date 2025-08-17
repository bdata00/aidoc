import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Folder, 
  FolderPlus, 
  Upload, 
  Grid, 
  List, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Share, 
  Eye, 
  Download, 
  Star, 
  ChevronRight,
  FileText,
  Image,
  Video,
  Music,
  File,
  X
} from "lucide-react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { MediaFolder, MediaFile, User } from "@shared/schema";

// Media tags configuration
const MEDIA_TAGS = [
  { name: "Công việc", value: "work", color: "bg-blue-500" },
  { name: "Cá nhân", value: "personal", color: "bg-green-500" },
  { name: "Dự án", value: "project", color: "bg-purple-500" },
  { name: "Quan trọng", value: "important", color: "bg-red-500" },
  { name: "Lưu trữ", value: "archive", color: "bg-gray-500" },
  { name: "Tạm thời", value: "temp", color: "bg-yellow-500" },
  { name: "Chia sẻ", value: "shared", color: "bg-orange-500" },
  { name: "Riêng tư", value: "private", color: "bg-pink-500" }
];

export default function Media() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentFolder, setCurrentFolder] = useState<number | null>(null);
  const [expandedFolders, setExpandedFolders] = useState<Set<number>>(new Set());
  const [folderPath, setFolderPath] = useState<MediaFolder[]>([]);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [sortBy, setSortBy] = useState("name");
  const [filterType, setFilterType] = useState("all");
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [isEditFolderOpen, setIsEditFolderOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<MediaFolder | null>(null);
  const [folderName, setFolderName] = useState("");
  const [folderDescription, setFolderDescription] = useState("");
  const [folderType, setFolderType] = useState<"folder" | "album">("folder");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isStarred, setIsStarred] = useState(false);
  const [customTagName, setCustomTagName] = useState("");
  const [customTagColor, setCustomTagColor] = useState("#3b82f6");
  const [customTags, setCustomTags] = useState<Array<{name: string, value: string, color: string}>>([]);
  const [draggedItem, setDraggedItem] = useState<{ id: number; type: 'folder' | 'file' } | null>(null);
  const [previewFile, setPreviewFile] = useState<MediaFile | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch data
  const { data: folders = [], isLoading: foldersLoading } = useQuery<MediaFolder[]>({
    queryKey: ['/api/media/folders'],
  });

  const { data: files = [], isLoading: filesLoading } = useQuery<MediaFile[]>({
    queryKey: ['/api/media/files'],
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['/api/users'],
  });

  // Mutations
  const createFolderMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/media/folders', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/media/folders'] });
      setIsCreateFolderOpen(false);
      resetFolderForm();
      toast({ title: "Tạo thư mục thành công" });
    },
  });

  const updateFolderMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => 
      apiRequest(`/api/media/folders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/media/folders'] });
      setIsEditFolderOpen(false);
      resetFolderForm();
      toast({ title: "Cập nhật thư mục thành công" });
    },
  });

  const deleteFolderMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/api/media/folders/${id}`, {
      method: 'DELETE',
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/media/folders'] });
      toast({ title: "Xóa thư mục thành công" });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch('/api/media/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/media/files'] });
      toast({ title: "Upload thành công" });
    },
  });

  // Helper functions
  const resetFolderForm = () => {
    setFolderName("");
    setFolderDescription("");
    setFolderType("folder");
    setSelectedTags([]);
    setIsStarred(false);
    setEditingFolder(null);
    setCustomTagName("");
    setCustomTagColor("#3b82f6");
  };

  // Predefined color palette
  const colorPalette = [
    "#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", 
    "#ec4899", "#06b6d4", "#84cc16", "#f97316", "#6366f1",
    "#14b8a6", "#f43f5e", "#8b5a2b", "#64748b", "#1f2937"
  ];

  // Function to add custom tag
  const addCustomTag = () => {
    if (!customTagName.trim()) return;
    
    const newTag = {
      name: customTagName,
      value: customTagName.toLowerCase().replace(/\s+/g, '-'),
      color: customTagColor
    };
    
    setCustomTags(prev => [...prev, newTag]);
    setSelectedTags(prev => [...prev, newTag.value]);
    setCustomTagName("");
    setCustomTagColor("#3b82f6");
  };

  // Get all available tags (predefined + custom)
  const getAllTags = () => {
    const predefinedTags = MEDIA_TAGS.map(tag => ({
      ...tag,
      color: tag.color.replace('bg-', '').replace('-500', '')
    }));
    
    return [...predefinedTags, ...customTags];
  };

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getUserName = (userId: number) => {
    const user = users.find(u => u.id === userId);
    return user?.fullName || user?.username || 'Unknown';
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image': return Image;
      case 'video': return Video;
      case 'audio': return Music;
      case 'document': return FileText;
      default: return File;
    }
  };

  const getFolderIconColor = (tag?: string, type?: string) => {
    if (tag) {
      const tagInfo = MEDIA_TAGS.find(t => t.value === tag);
      if (tagInfo) {
        const colorMap: Record<string, string> = {
          'bg-blue-500': 'text-blue-500',
          'bg-green-500': 'text-green-500',
          'bg-purple-500': 'text-purple-500',
          'bg-red-500': 'text-red-500',
          'bg-gray-500': 'text-gray-500',
          'bg-yellow-500': 'text-yellow-500',
          'bg-orange-500': 'text-orange-500',
          'bg-pink-500': 'text-pink-500',
        };
        return colorMap[tagInfo.color] || 'text-blue-500';
      }
    }
    return type === 'album' ? 'text-purple-500' : 'text-blue-500';
  };

  // Tree navigation functions
  const buildFolderTree = (folders: MediaFolder[]) => {
    const tree: any = {};
    const rootFolders: MediaFolder[] = [];
    
    folders.forEach(folder => {
      if (!folder.parentId) {
        rootFolders.push(folder);
      }
      tree[folder.id] = {
        ...folder,
        children: folders.filter(f => f.parentId === folder.id)
      };
    });
    
    return { tree, rootFolders };
  };

  const toggleFolderExpansion = (folderId: number) => {
    setExpandedFolders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(folderId)) {
        newSet.delete(folderId);
      } else {
        newSet.add(folderId);
      }
      return newSet;
    });
  };

  const navigateToFolder = (folderId: number | null) => {
    setCurrentFolder(folderId);
    
    // Build breadcrumb path
    if (folderId) {
      const path: MediaFolder[] = [];
      let currentId: number | null = folderId;
      
      while (currentId) {
        const folder = folders.find(f => f.id === currentId);
        if (folder) {
          path.unshift(folder);
          currentId = folder.parentId || null;
        } else {
          break;
        }
      }
      setFolderPath(path);
    } else {
      setFolderPath([]);
    }
  };

  const { tree: folderTree, rootFolders } = buildFolderTree(folders);

  // Tree view component
  const FolderTreeItem = ({ folder, level = 0 }: { folder: any; level?: number }) => {
    const hasChildren = folder.children && folder.children.length > 0;
    const isExpanded = expandedFolders.has(folder.id);
    const isSelected = currentFolder === folder.id;

    return (
      <div key={folder.id}>
        <div
          className={`flex items-center py-1 px-2 cursor-pointer rounded hover:bg-gray-100 ${
            isSelected ? 'bg-blue-100 text-blue-800' : ''
          }`}
          style={{ paddingLeft: `${level * 16 + 8}px` }}
          onClick={() => navigateToFolder(folder.id)}
        >
          {hasChildren && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFolderExpansion(folder.id);
              }}
              className="mr-1 p-0.5 hover:bg-gray-200 rounded"
            >
              {isExpanded ? (
                <ChevronRight className="h-3 w-3 rotate-90 transition-transform" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
            </button>
          )}
          {!hasChildren && <div className="w-4 mr-1"></div>}
          <Folder className={`h-4 w-4 mr-2 ${getFolderIconColor(folder.tags?.[0], folder.type)}`} />
          <span className="text-sm truncate">{folder.name}</span>
          {folder.isStarred && <Star className="h-3 w-3 ml-1 fill-yellow-400 text-yellow-400" />}
        </div>
        {hasChildren && isExpanded && (
          <div>
            {folder.children.map((child: any) => (
              <FolderTreeItem key={child.id} folder={child} level={level + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  // Get current folder's children and files
  const currentFolderChildren = folders.filter(f => f.parentId === currentFolder);
  const currentFiles = files.filter(f => f.folderId === currentFolder);

  // Event handlers
  const handleCreateFolder = () => {
    if (!folderName.trim()) return;
    
    createFolderMutation.mutate({
      name: folderName,
      description: folderDescription,
      type: folderType,
      tags: selectedTags,
      isStarred,
      parentId: currentFolder,
    });
  };

  const handleEditFolder = (folder: MediaFolder) => {
    setEditingFolder(folder);
    setFolderName(folder.name);
    setFolderDescription(folder.description || "");
    setSelectedTags(folder.tags || []);
    setIsStarred(folder.isStarred || false);
    setIsEditFolderOpen(true);
  };

  const handleUpdateFolder = () => {
    if (!editingFolder) return;
    
    updateFolderMutation.mutate({
      id: editingFolder.id,
      data: {
        name: folderName,
        description: folderDescription,
        tags: selectedTags,
        isStarred,
      }
    });
  };

  const handleDeleteFolder = (id: number) => {
    if (confirm('Bạn có chắc muốn xóa thư mục này?')) {
      deleteFolderMutation.mutate(id);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const formData = new FormData();
    Array.from(files).forEach(file => {
      formData.append('files', file);
    });
    
    if (currentFolder) {
      formData.append('folderId', currentFolder.toString());
    }

    uploadMutation.mutate(formData);
  };

  const handlePreviewFile = async (file: MediaFile) => {
    if (!isMediaPreviewSupported(file)) return;
    
    setIsLoading(true);
    setPreviewFile(file);
    
    // Find current slide index
    const mediaFiles = files.filter(f => isMediaPreviewSupported(f));
    const index = mediaFiles.findIndex(f => f.id === file.id);
    setCurrentSlideIndex(index);
    setIsLoading(false);
  };

  const isMediaPreviewSupported = (file: MediaFile) => {
    return file.type === 'image' || file.type === 'video';
  };

  const navigateSlide = (direction: 'prev' | 'next') => {
    const mediaFiles = files.filter(f => isMediaPreviewSupported(f));
    if (direction === 'prev') {
      setCurrentSlideIndex(prev => prev > 0 ? prev - 1 : mediaFiles.length - 1);
    } else {
      setCurrentSlideIndex(prev => prev < mediaFiles.length - 1 ? prev + 1 : 0);
    }
    const nextFile = mediaFiles[currentSlideIndex];
    if (nextFile) {
      setPreviewFile(nextFile);
    }
  };

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar Tree Explorer */}
      <div className="w-80 border-r bg-gray-50 flex flex-col">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Thư mục</h2>
            <Button size="sm" onClick={() => setIsCreateFolderOpen(true)}>
              <FolderPlus className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Root folder navigation */}
          <div
            className={`flex items-center py-1 px-2 cursor-pointer rounded hover:bg-gray-100 ${
              currentFolder === null ? 'bg-blue-100 text-blue-800' : ''
            }`}
            onClick={() => navigateToFolder(null)}
          >
            <Folder className="h-4 w-4 mr-2 text-blue-500" />
            <span className="text-sm font-medium">Thư mục gốc</span>
          </div>
        </div>

        {/* Tree View */}
        <div className="flex-1 overflow-y-auto p-2">
          {rootFolders.map(folder => (
            <FolderTreeItem key={folder.id} folder={folderTree[folder.id]} />
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="space-y-6 p-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Quản lý Media</h1>
              <p className="text-gray-600">Quản lý thư mục, album và tệp media</p>
              
              {/* Breadcrumb */}
              {folderPath.length > 0 && (
                <div className="flex items-center mt-2 text-sm text-gray-600">
                  <button
                    onClick={() => navigateToFolder(null)}
                    className="hover:text-blue-600"
                  >
                    Thư mục gốc
                  </button>
                  {folderPath.map((folder) => (
                    <div key={folder.id} className="flex items-center">
                      <ChevronRight className="h-4 w-4 mx-1" />
                      <button
                        onClick={() => navigateToFolder(folder.id)}
                        className="hover:text-blue-600"
                      >
                        {folder.name}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Button
                  variant={viewMode === "grid" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>

              <Button onClick={() => fileInputRef.current?.click()}>
                <Upload className="mr-2 h-4 w-4" />
                Upload File
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleFileUpload}
                accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
              />
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Tìm kiếm file và thư mục..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-40">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="folder">Thư mục</SelectItem>
                <SelectItem value="image">Hình ảnh</SelectItem>
                <SelectItem value="video">Video</SelectItem>
                <SelectItem value="audio">Âm thanh</SelectItem>
                <SelectItem value="document">Tài liệu</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Content */}
          <div className="border rounded-lg flex-1 overflow-auto">
            {viewMode === "grid" ? (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 p-6">
                {/* Folders */}
                {currentFolderChildren.map(folder => (
                  <Card 
                    key={`folder-${folder.id}`} 
                    className="cursor-pointer hover:shadow-lg transition-shadow group"
                    onDoubleClick={() => navigateToFolder(folder.id)}
                  >
                    <CardContent className="p-4 relative">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost" 
                            size="sm"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditFolder(folder)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Chỉnh sửa
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDeleteFolder(folder.id)}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Xóa
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>
                            <Share className="mr-2 h-4 w-4" />
                            Chia sẻ
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      
                      <div className="flex flex-col items-center space-y-2">
                        <Folder className={`h-12 w-12 ${getFolderIconColor(folder.tags?.[0], folder.type)}`} />
                        <span className="text-sm font-medium text-center truncate w-full" title={folder.name}>
                          {folder.name.length > 15 
                            ? `${folder.name.substring(0, 12)}...` 
                            : folder.name
                          }
                        </span>
                        <div className="flex items-center justify-center space-x-1">
                          {folder.type === 'album' && (
                            <Badge variant="secondary" className="text-xs">Album</Badge>
                          )}
                          {folder.isStarred && <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />}
                          {folder.tags && folder.tags.length > 0 && (
                            <div className="flex space-x-1">
                              {folder.tags.slice(0, 3).map(tag => (
                                <div
                                  key={tag}
                                  className={`w-2 h-2 rounded-full ${MEDIA_TAGS.find(t => t.value === tag)?.color || 'bg-gray-300'}`}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {/* Files */}
                {currentFiles.map(file => {
                  const IconComponent = getFileIcon(file.type);
                  return (
                    <Card 
                      key={`file-${file.id}`} 
                      className="cursor-pointer hover:shadow-lg transition-shadow group"
                    >
                      <CardContent className="p-4 relative">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost" 
                              size="sm"
                              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handlePreviewFile(file)}>
                              <Eye className="mr-2 h-4 w-4" />
                              Xem
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Download className="mr-2 h-4 w-4" />
                              Tải xuống
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="mr-2 h-4 w-4" />
                              Chỉnh sửa
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <Share className="mr-2 h-4 w-4" />
                              Chia sẻ
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Trash2 className="mr-2 h-4 w-4" />
                              Xóa
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                        
                        <div className="flex flex-col items-center space-y-2">
                          {file.type === 'image' && file.thumbnailPath ? (
                            <img 
                              src={file.thumbnailPath} 
                              alt={file.name}
                              className="h-12 w-12 object-cover rounded"
                            />
                          ) : (
                            <IconComponent className="h-12 w-12 text-gray-500" />
                          )}
                          <span className="text-sm font-medium text-center truncate w-full" title={file.originalName || file.name}>
                            {(file.originalName || file.name).length > 15 
                              ? `${(file.originalName || file.name).substring(0, 12)}...` 
                              : (file.originalName || file.name)
                            }
                          </span>
                          <div className="flex items-center justify-center space-x-1">
                            {file.isStarred && <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />}
                            <span className="text-xs text-gray-400">{formatFileSize(file.fileSize)}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="divide-y">
                {/* Folders in list view */}
                {currentFolderChildren.map(folder => (
                  <div key={`folder-${folder.id}`} className="flex items-center p-4 hover:bg-gray-50 cursor-pointer"
                       onDoubleClick={() => navigateToFolder(folder.id)}>
                    <Folder className="h-8 w-8 text-blue-500 mr-4" />
                    <div className="flex-1">
                      <div className="font-medium">{folder.name}</div>
                      <div className="text-sm text-gray-500">
                        {folder.createdAt && format(new Date(folder.createdAt), "dd/MM/yyyy HH:mm", { locale: vi })}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {folder.isStarred && <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />}
                      <span className="text-sm text-gray-500">{getUserName(folder.createdBy)}</span>
                    </div>
                  </div>
                ))}

                {/* Files in list view */}
                {currentFiles.map(file => {
                  const IconComponent = getFileIcon(file.type);
                  return (
                    <div key={`file-${file.id}`} className="flex items-center p-4 hover:bg-gray-50">
                      <IconComponent className="h-8 w-8 text-gray-500 mr-4" />
                      <div className="flex-1">
                        <div className="font-medium">{file.originalName}</div>
                        <div className="text-sm text-gray-500">
                          {formatFileSize(file.fileSize)} • {file.mimeType} • {format(new Date(file.createdAt), "dd/MM/yyyy HH:mm", { locale: vi })}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {file.isStarred && <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />}
                        <span className="text-sm text-gray-500">{getUserName(file.uploadedBy)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {(foldersLoading || filesLoading) && (
              <div className="p-8 text-center">
                <div className="text-gray-500">Đang tải...</div>
              </div>
            )}

            {!foldersLoading && !filesLoading && currentFolderChildren.length === 0 && currentFiles.length === 0 && (
              <div className="p-8 text-center">
                <div className="text-gray-500">Chưa có thư mục hoặc file nào trong thư mục này</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Folder Dialog */}
      <Dialog open={isCreateFolderOpen} onOpenChange={setIsCreateFolderOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tạo thư mục mới</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="folder-name">Tên thư mục</Label>
              <Input
                id="folder-name"
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                placeholder="Nhập tên thư mục"
              />
            </div>
            
            <div>
              <Label htmlFor="folder-type">Loại</Label>
              <Select value={folderType} onValueChange={(value: "folder" | "album") => setFolderType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="folder">Thư mục</SelectItem>
                  <SelectItem value="album">Album (chỉ media)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="folder-description">Mô tả</Label>
              <Textarea
                id="folder-description"
                value={folderDescription}
                onChange={(e) => setFolderDescription(e.target.value)}
                placeholder="Mô tả thư mục"
              />
            </div>

            <div>
              <Label>Tags</Label>
              
              {/* Selected Tags */}
              <div className="flex flex-wrap gap-2 mt-2 mb-4">
                {getAllTags().filter(tag => selectedTags.includes(tag.value)).map(tag => (
                  <div
                    key={tag.value}
                    className="flex items-center bg-gray-100 rounded-full px-3 py-1 text-sm"
                  >
                    <div 
                      className="w-3 h-3 rounded-full mr-2" 
                      style={{ backgroundColor: tag.color.startsWith('#') ? tag.color : `var(--${tag.color})` }}
                    />
                    <span>{tag.name}</span>
                    <button
                      onClick={() => setSelectedTags(selectedTags.filter(t => t !== tag.value))}
                      className="ml-2 text-gray-500 hover:text-red-500"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              {/* Available Tags */}
              <div className="space-y-3">
                <div>
                  <h4 className="text-sm font-medium mb-2">Tags có sẵn</h4>
                  <div className="flex flex-wrap gap-2">
                    {getAllTags().filter(tag => !selectedTags.includes(tag.value)).map(tag => (
                      <Button
                        key={tag.value}
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedTags([...selectedTags, tag.value])}
                      >
                        <div 
                          className="w-3 h-3 rounded-full mr-2" 
                          style={{ backgroundColor: tag.color.startsWith('#') ? tag.color : `var(--${tag.color})` }}
                        />
                        {tag.name}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Create Custom Tag */}
                <div className="border-t pt-3">
                  <h4 className="text-sm font-medium mb-2">Tạo tag mới</h4>
                  <div className="space-y-3">
                    <div>
                      <Input
                        placeholder="Tên tag..."
                        value={customTagName}
                        onChange={(e) => setCustomTagName(e.target.value)}
                      />
                    </div>
                    
                    <div>
                      <Label className="text-sm">Chọn màu</Label>
                      <div className="grid grid-cols-5 gap-2 mt-2">
                        {colorPalette.map(color => (
                          <button
                            key={color}
                            type="button"
                            onClick={() => setCustomTagColor(color)}
                            className={`w-8 h-8 rounded-full border-2 transition-all ${
                              customTagColor === color 
                                ? 'border-gray-900 scale-110' 
                                : 'border-gray-300 hover:scale-105'
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      
                      {/* Custom color input */}
                      <div className="flex items-center gap-2 mt-2">
                        <input
                          type="color"
                          value={customTagColor}
                          onChange={(e) => setCustomTagColor(e.target.value)}
                          className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
                        />
                        <span className="text-sm text-gray-500">Hoặc chọn màu tùy chỉnh</span>
                      </div>
                    </div>
                    
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addCustomTag}
                      disabled={!customTagName.trim()}
                    >
                      <div 
                        className="w-3 h-3 rounded-full mr-2" 
                        style={{ backgroundColor: customTagColor }}
                      />
                      Thêm tag
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => {
                setIsCreateFolderOpen(false);
                resetFolderForm();
              }}>
                Hủy
              </Button>
              <Button onClick={handleCreateFolder} disabled={createFolderMutation.isPending}>
                Tạo
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Folder Dialog */}
      <Dialog open={isEditFolderOpen} onOpenChange={setIsEditFolderOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Chỉnh sửa thư mục</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-folder-name">Tên thư mục</Label>
              <Input
                id="edit-folder-name"
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                placeholder="Nhập tên thư mục"
              />
            </div>
            
            <div>
              <Label htmlFor="edit-folder-description">Mô tả</Label>
              <Textarea
                id="edit-folder-description"
                value={folderDescription}
                onChange={(e) => setFolderDescription(e.target.value)}
                placeholder="Mô tả thư mục"
              />
            </div>

            <div>
              <Label>Tags</Label>
              
              {/* Selected Tags */}
              <div className="flex flex-wrap gap-2 mt-2 mb-4">
                {getAllTags().filter(tag => selectedTags.includes(tag.value)).map(tag => (
                  <div
                    key={tag.value}
                    className="flex items-center bg-gray-100 rounded-full px-3 py-1 text-sm"
                  >
                    <div 
                      className="w-3 h-3 rounded-full mr-2" 
                      style={{ backgroundColor: tag.color.startsWith('#') ? tag.color : `var(--${tag.color})` }}
                    />
                    <span>{tag.name}</span>
                    <button
                      onClick={() => setSelectedTags(selectedTags.filter(t => t !== tag.value))}
                      className="ml-2 text-gray-500 hover:text-red-500"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              {/* Available Tags */}
              <div className="space-y-3">
                <div>
                  <h4 className="text-sm font-medium mb-2">Tags có sẵn</h4>
                  <div className="flex flex-wrap gap-2">
                    {getAllTags().filter(tag => !selectedTags.includes(tag.value)).map(tag => (
                      <Button
                        key={tag.value}
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedTags([...selectedTags, tag.value])}
                      >
                        <div 
                          className="w-3 h-3 rounded-full mr-2" 
                          style={{ backgroundColor: tag.color.startsWith('#') ? tag.color : `var(--${tag.color})` }}
                        />
                        {tag.name}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Create Custom Tag */}
                <div className="border-t pt-3">
                  <h4 className="text-sm font-medium mb-2">Tạo tag mới</h4>
                  <div className="space-y-3">
                    <div>
                      <Input
                        placeholder="Tên tag..."
                        value={customTagName}
                        onChange={(e) => setCustomTagName(e.target.value)}
                      />
                    </div>
                    
                    <div>
                      <Label className="text-sm">Chọn màu</Label>
                      <div className="grid grid-cols-5 gap-2 mt-2">
                        {colorPalette.map(color => (
                          <button
                            key={color}
                            type="button"
                            onClick={() => setCustomTagColor(color)}
                            className={`w-8 h-8 rounded-full border-2 transition-all ${
                              customTagColor === color 
                                ? 'border-gray-900 scale-110' 
                                : 'border-gray-300 hover:scale-105'
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      
                      {/* Custom color input */}
                      <div className="flex items-center gap-2 mt-2">
                        <input
                          type="color"
                          value={customTagColor}
                          onChange={(e) => setCustomTagColor(e.target.value)}
                          className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
                        />
                        <span className="text-sm text-gray-500">Hoặc chọn màu tùy chỉnh</span>
                      </div>
                    </div>
                    
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addCustomTag}
                      disabled={!customTagName.trim()}
                    >
                      <div 
                        className="w-3 h-3 rounded-full mr-2" 
                        style={{ backgroundColor: customTagColor }}
                      />
                      Thêm tag
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox 
                id="folder-starred"
                checked={isStarred}
                onCheckedChange={(checked) => setIsStarred(!!checked)}
              />
              <Label htmlFor="folder-starred">Đánh dấu sao</Label>
            </div>

            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => {
                setIsEditFolderOpen(false);
                resetFolderForm();
              }}>
                Hủy
              </Button>
              <Button onClick={handleUpdateFolder} disabled={updateFolderMutation.isPending}>
                Cập nhật
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      {previewFile && (
        <Dialog open={!!previewFile} onOpenChange={() => setPreviewFile(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] p-0">
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                className="absolute top-2 right-2 z-10 bg-black/50 text-white hover:bg-black/70"
                onClick={() => setPreviewFile(null)}
              >
                <X className="h-4 w-4" />
              </Button>
              
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="text-white">Đang tải...</div>
                </div>
              ) : (
                <div className="relative">
                  {previewFile.type === 'image' ? (
                    <img
                      src={`/api/media/view/${previewFile.id}`}
                      alt={previewFile.name}
                      className="w-full h-auto max-h-[80vh] object-contain"
                    />
                  ) : previewFile.type === 'video' ? (
                    <video
                      src={`/api/media/view/${previewFile.id}`}
                      controls
                      className="w-full h-auto max-h-[80vh]"
                    />
                  ) : null}
                  
                  {/* Navigation buttons */}
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigateSlide('prev')}
                    >
                      Trước
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigateSlide('next')}
                    >
                      Sau
                    </Button>
                  </div>
                </div>
              )}
              
              <div className="p-4 bg-white">
                <h3 className="font-semibold">{previewFile.originalName}</h3>
                <div className="text-sm text-gray-500 mt-1">
                  {formatFileSize(previewFile.fileSize)} • {previewFile.mimeType}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}