import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Folder, MoreHorizontal, Plus, Grid3X3, List, Upload, Eye, Download, Edit, Share, Trash2, Star, FileText, FileImage, FileVideo, Music, Archive, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { User, MediaFolder, MediaFile } from "@shared/schema";

// Predefined media tags
const MEDIA_TAGS = [
  { name: "Công việc", value: "work", color: "bg-blue-500" },
  { name: "Cá nhân", value: "personal", color: "bg-green-500" },
  { name: "Dự án", value: "project", color: "bg-purple-500" },
  { name: "Quan trọng", value: "important", color: "bg-red-500" },
  { name: "Lưu trữ", value: "archive", color: "bg-gray-500" },
  { name: "Tạm thời", value: "temporary", color: "bg-yellow-500" },
  { name: "Chia sẻ", value: "shared", color: "bg-orange-500" },
  { name: "Riêng tư", value: "private", color: "bg-pink-500" }
];

// File type icons
const getFileIcon = (type: string) => {
  switch (type) {
    case 'image': return FileImage;
    case 'video': return FileVideo;
    case 'audio': return Music;
    case 'archive': return Archive;
    default: return FileText;
  }
};

// Folder icon colors
const getFolderIconColor = (tag?: string, type?: string) => {
  if (type === 'album') return 'text-purple-500';
  const tagColor = MEDIA_TAGS.find(t => t.value === tag);
  if (tagColor) {
    return tagColor.color.replace('bg-', 'text-');
  }
  return 'text-blue-500';
};

export default function MediaPage() {
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showCreateFolderDialog, setShowCreateFolderDialog] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [folderDescription, setFolderDescription] = useState("");
  const [folderType, setFolderType] = useState<'folder' | 'album'>('folder');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isStarred, setIsStarred] = useState(false);
  const [customTags, setCustomTags] = useState<any[]>([]);
  const [customTagName, setCustomTagName] = useState("");
  const [customTagColor, setCustomTagColor] = useState("#3b82f6");
  const [currentFolderId, setCurrentFolderId] = useState<number | null>(null);
  const [breadcrumb, setBreadcrumb] = useState<{id: number | null, name: string}[]>([{id: null, name: "Thư mục gốc"}]);
  const [editingFolder, setEditingFolder] = useState<MediaFolder | null>(null);
  const [previewFile, setPreviewFile] = useState<MediaFile | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFileType, setSelectedFileType] = useState<string>("all");

  // Queries
  const { data: folders = [], isLoading: foldersLoading } = useQuery({
    queryKey: ['/api/media/folders', currentFolderId],
  });

  const { data: files = [], isLoading: filesLoading } = useQuery({
    queryKey: ['/api/media/files', currentFolderId],
  });

  const { data: users = [] } = useQuery({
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
      setShowCreateFolderDialog(false);
      resetFolderForm();
      toast({
        title: "Thành công",
        description: "Thư mục đã được tạo thành công.",
      });
    },
    onError: (error) => {
      toast({
        title: "Lỗi",
        description: "Không thể tạo thư mục.",
        variant: "destructive",
      });
    },
  });

  const uploadFilesMutation = useMutation({
    mutationFn: (formData: FormData) => apiRequest('/api/media/upload', {
      method: 'POST',
      body: formData,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/media/files'] });
      setShowUploadDialog(false);
      toast({
        title: "Thành công",
        description: "File đã được upload thành công.",
      });
    },
    onError: (error) => {
      toast({
        title: "Lỗi",
        description: "Không thể upload file.",
        variant: "destructive",
      });
    },
  });

  const deleteFileMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/api/media/files/${id}`, {
      method: 'DELETE',
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/media/files'] });
      toast({
        title: "Thành công",
        description: "File đã được xóa thành công.",
      });
    },
    onError: (error) => {
      toast({
        title: "Lỗi",
        description: "Không thể xóa file.",
        variant: "destructive",
      });
    },
  });

  const deleteFolderMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/api/media/folders/${id}`, {
      method: 'DELETE',
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/media/folders'] });
      toast({
        title: "Thành công",
        description: "Thư mục đã được xóa thành công.",
      });
    },
    onError: (error) => {
      toast({
        title: "Lỗi",
        description: "Không thể xóa thư mục.",
        variant: "destructive",
      });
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

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const formData = new FormData();
      Array.from(files).forEach(file => {
        formData.append('files', file);
      });
      if (currentFolderId) {
        formData.append('folderId', currentFolderId.toString());
      }
      uploadFilesMutation.mutate(formData);
    }
  };

  const handlePreviewFile = (file: MediaFile) => {
    setPreviewFile(file);
    setShowPreviewDialog(true);
  };

  const handleDownloadFile = (fileId: number) => {
    window.open(`/api/media/download/${fileId}`, '_blank');
  };

  const handleShareFile = async (fileId: number) => {
    const shareUrl = `${window.location.origin}/api/media/public/${fileId}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast({
        title: "Thành công",
        description: "Link chia sẻ đã được sao chép vào clipboard.",
      });
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Không thể sao chép link chia sẻ.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteFile = (fileId: number) => {
    if (confirm("Bạn có chắc chắn muốn xóa file này?")) {
      deleteFileMutation.mutate(fileId);
    }
  };

  const handleDeleteFolder = (folderId: number) => {
    if (confirm("Bạn có chắc chắn muốn xóa thư mục này?")) {
      deleteFolderMutation.mutate(folderId);
    }
  };

  const handleCreateFolder = () => {
    const folderData = {
      name: folderName,
      description: folderDescription,
      type: folderType,
      tags: selectedTags,
      isStarred,
      parentId: currentFolderId,
    };

    if (editingFolder) {
      // Update existing folder logic would go here
    } else {
      createFolderMutation.mutate(folderData);
    }
  };

  const handleFolderClick = (folder: MediaFolder) => {
    setCurrentFolderId(folder.id);
    setBreadcrumb(prev => [...prev, { id: folder.id, name: folder.name }]);
  };

  const handleBreadcrumbClick = (item: {id: number | null, name: string}, index: number) => {
    setCurrentFolderId(item.id);
    setBreadcrumb(prev => prev.slice(0, index + 1));
  };

  // Filter files and folders based on search term and file type
  const filteredFiles = files.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedFileType === 'all' || file.fileType === selectedFileType;
    return matchesSearch && matchesType;
  });

  const filteredFolders = folders.filter(folder => 
    folder.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Quản lý Media</h1>
          <p className="text-muted-foreground">Quản lý thư mục, album và tập media</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('grid')}
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" />
          </Button>
          <Button onClick={() => setShowCreateFolderDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Tạo thư mục
          </Button>
          <Button onClick={() => setShowUploadDialog(true)}>
            <Upload className="h-4 w-4 mr-2" />
            Upload
          </Button>
        </div>
      </div>

      {/* Breadcrumb Navigation */}
      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
        {breadcrumb.map((item, index) => (
          <div key={index} className="flex items-center space-x-2">
            {index > 0 && <span>/</span>}
            <Button
              variant="ghost"
              size="sm"
              className="h-auto p-0 text-sm"
              onClick={() => handleBreadcrumbClick(item, index)}
            >
              {item.name}
            </Button>
          </div>
        ))}
      </div>

      {/* Search and Filter */}
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <Input
            placeholder="Tìm kiếm file và thư mục..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
          />
        </div>
        <Select value={selectedFileType} onValueChange={setSelectedFileType}>
          <SelectTrigger className="w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Lọc theo loại file" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả file</SelectItem>
            <SelectItem value="image">Hình ảnh</SelectItem>
            <SelectItem value="video">Video</SelectItem>
            <SelectItem value="audio">Âm thanh</SelectItem>
            <SelectItem value="document">Tài liệu</SelectItem>
            <SelectItem value="archive">File nén</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Content Area */}
      <div className="space-y-6">
        {/* Folders */}
        {filteredFolders.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-3">Thư mục</h2>
            <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" : "space-y-2"}>
              {filteredFolders.map((folder) => {
                const IconComponent = Folder;
                const iconColor = getFolderIconColor(folder.tags?.[0], folder.type);
                
                return viewMode === 'grid' ? (
                  <Card key={folder.id} className="group hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleFolderClick(folder)}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <IconComponent className={`h-8 w-8 ${iconColor}`} />
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost" 
                              size="sm"
                              className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleFolderClick(folder); }}>
                              <Eye className="mr-2 h-4 w-4" />
                              Mở
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setEditingFolder(folder); setShowCreateFolderDialog(true); }}>
                              <Edit className="mr-2 h-4 w-4" />
                              Chỉnh sửa
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleDeleteFolder(folder.id); }}>
                              <Trash2 className="mr-2 h-4 w-4" />
                              Xóa
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <div className="space-y-1">
                        <div className="font-medium text-sm">{folder.name}</div>
                        {folder.description && (
                          <div className="text-xs text-muted-foreground">{folder.description}</div>
                        )}
                        <div className="flex items-center gap-1 flex-wrap">
                          {folder.type === 'album' && (
                            <Badge variant="secondary" className="text-xs">Album</Badge>
                          )}
                          {folder.tags?.map((tag) => {
                            const tagInfo = MEDIA_TAGS.find(t => t.value === tag);
                            return tagInfo ? (
                              <Badge key={tag} variant="outline" className="text-xs">
                                {tagInfo.name}
                              </Badge>
                            ) : null;
                          })}
                          {folder.isStarred && <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <div key={folder.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer" onClick={() => handleFolderClick(folder)}>
                    <div className="flex items-center space-x-3">
                      <IconComponent className={`h-6 w-6 ${iconColor}`} />
                      <div>
                        <div className="font-medium">{folder.name}</div>
                        {folder.description && (
                          <div className="text-sm text-muted-foreground">{folder.description}</div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center gap-1">
                        {folder.type === 'album' && (
                          <Badge variant="secondary" className="text-xs">Album</Badge>
                        )}
                        {folder.tags?.map((tag) => {
                          const tagInfo = MEDIA_TAGS.find(t => t.value === tag);
                          return tagInfo ? (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tagInfo.name}
                            </Badge>
                          ) : null;
                        })}
                        {folder.isStarred && <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />}
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost" 
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleFolderClick(folder); }}>
                            <Eye className="mr-2 h-4 w-4" />
                            Mở
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setEditingFolder(folder); setShowCreateFolderDialog(true); }}>
                            <Edit className="mr-2 h-4 w-4" />
                            Chỉnh sửa
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleDeleteFolder(folder.id); }}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Xóa
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Files */}
        {filteredFiles.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-3">Files</h2>
            <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" : "space-y-2"}>
              {filteredFiles.map((file) => {
                const IconComponent = getFileIcon(file.fileType);
                const fileExtension = file.name.split('.').pop()?.toUpperCase() || '';
                
                return viewMode === 'grid' ? (
                  <Card key={file.id} className="group hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="relative">
                          {file.fileType === 'image' ? (
                            <img 
                              src={`/api/media/public/${file.id}`}
                              alt={file.name}
                              className="w-full h-32 object-cover rounded cursor-pointer"
                              onClick={() => handlePreviewFile(file)}
                            />
                          ) : file.fileType === 'video' ? (
                            <div className="relative w-full h-32 bg-black rounded overflow-hidden cursor-pointer" onClick={() => handlePreviewFile(file)}>
                              <video className="w-full h-full object-cover">
                                <source src={`/api/media/public/${file.id}`} />
                              </video>
                              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                                <div className="w-12 h-12 rounded-full bg-white bg-opacity-20 flex items-center justify-center">
                                  <div className="w-0 h-0 border-l-4 border-l-white border-y-2 border-y-transparent ml-1"></div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="w-full h-32 bg-muted rounded flex items-center justify-center cursor-pointer" onClick={() => handlePreviewFile(file)}>
                              <IconComponent className="h-12 w-12 text-muted-foreground" />
                            </div>
                          )}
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
                              <DropdownMenuItem onClick={() => handleDownloadFile(file.id)}>
                                <Download className="mr-2 h-4 w-4" />
                                Tải xuống
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Edit className="mr-2 h-4 w-4" />
                                Chỉnh sửa
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleShareFile(file.id)}>
                                <Share className="mr-2 h-4 w-4" />
                                Chia sẻ
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleDeleteFile(file.id)}>
                                <Trash2 className="mr-2 h-4 w-4" />
                                Xóa
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        <div className="space-y-1">
                          <div className="font-medium text-sm truncate">{file.name}</div>
                          <div className="flex items-center justify-between">
                            <div className="text-xs text-muted-foreground">{formatFileSize(file.fileSize)}</div>
                            <Badge variant="outline" className="text-xs">{fileExtension}</Badge>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="text-xs text-muted-foreground">
                              {file.uploadedAt ? new Date(file.uploadedAt).toLocaleDateString('vi-VN') : ''}
                            </div>
                            {file.isStarred && <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <div key={file.id} className="grid grid-cols-12 gap-4 items-center p-3 border rounded-lg hover:bg-muted/50">
                    <div className="col-span-1 flex items-center justify-center">
                      <IconComponent className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div className="col-span-6">
                      <div className="font-medium">{file.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {file.uploadedAt ? new Date(file.uploadedAt).toLocaleDateString('vi-VN') : ''}
                      </div>
                    </div>
                    <div className="col-span-2">
                      <div className="font-medium">{formatFileSize(file.fileSize)}</div>
                      <Badge variant="outline" className="text-xs mt-1">
                        {fileExtension}
                      </Badge>
                    </div>
                    <div className="col-span-2">
                      <div className="text-sm text-muted-foreground capitalize">{file.fileType}</div>
                    </div>
                    <div className="col-span-1 flex items-center justify-end">
                      {file.isStarred && <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-6 w-6 p-0 ml-2">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handlePreviewFile(file)}>
                            <Eye className="mr-2 h-4 w-4" />
                            Xem
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDownloadFile(file.id)}>
                            <Download className="mr-2 h-4 w-4" />
                            Tải xuống
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Chỉnh sửa
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleShareFile(file.id)}>
                            <Share className="mr-2 h-4 w-4" />
                            Chia sẻ
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDeleteFile(file.id)}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Xóa
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty state */}
        {filteredFolders.length === 0 && filteredFiles.length === 0 && !foldersLoading && !filesLoading && (
          <div className="text-center py-12">
            <Folder className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Chưa có file hoặc thư mục</h3>
            <p className="text-muted-foreground mb-4">Bắt đầu bằng cách tạo thư mục hoặc upload file đầu tiên</p>
            <div className="flex justify-center gap-2">
              <Button onClick={() => setShowCreateFolderDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Tạo thư mục
              </Button>
              <Button variant="outline" onClick={() => setShowUploadDialog(true)}>
                <Upload className="h-4 w-4 mr-2" />
                Upload file
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Folder Dialog */}
      <Dialog open={showCreateFolderDialog} onOpenChange={setShowCreateFolderDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingFolder ? "Chỉnh sửa thư mục" : "Tạo thư mục mới"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="folderName">Tên thư mục</Label>
                <Input
                  id="folderName"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  placeholder="Nhập tên thư mục"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="folderType">Loại</Label>
                <Select value={folderType} onValueChange={(value: 'folder' | 'album') => setFolderType(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="folder">Thư mục</SelectItem>
                    <SelectItem value="album">Album</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="folderDescription">Mô tả</Label>
              <Textarea
                id="folderDescription"
                value={folderDescription}
                onChange={(e) => setFolderDescription(e.target.value)}
                placeholder="Nhập mô tả thư mục (tùy chọn)"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Tags</Label>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {getAllTags().map((tag) => (
                    <div key={tag.value} className="flex items-center space-x-2">
                      <Checkbox
                        id={tag.value}
                        checked={selectedTags.includes(tag.value)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedTags(prev => [...prev, tag.value]);
                          } else {
                            setSelectedTags(prev => prev.filter(t => t !== tag.value));
                          }
                        }}
                      />
                      <Label htmlFor={tag.value} className="text-sm flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded"
                          style={{ backgroundColor: tag.color }}
                        ></div>
                        {tag.name}
                      </Label>
                    </div>
                  ))}
                </div>

                {/* Custom tag creation */}
                <div className="border-t pt-3 space-y-2">
                  <Label className="text-sm font-medium">Tạo tag tùy chỉnh</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Tên tag"
                      value={customTagName}
                      onChange={(e) => setCustomTagName(e.target.value)}
                      className="flex-1"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={customTagColor}
                        onChange={(e) => setCustomTagColor(e.target.value)}
                        className="w-10 h-10 rounded border"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={addCustomTag}
                        disabled={!customTagName.trim()}
                      >
                        Thêm
                      </Button>
                    </div>
                  </div>
                  
                  {/* Color palette */}
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Màu gợi ý:</Label>
                    <div className="flex gap-1 flex-wrap">
                      {colorPalette.map((color) => (
                        <button
                          key={color}
                          type="button"
                          className="w-6 h-6 rounded border-2 border-transparent hover:border-gray-300"
                          style={{ backgroundColor: color }}
                          onClick={() => setCustomTagColor(color)}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="isStarred"
                checked={isStarred}
                onCheckedChange={setIsStarred}
              />
              <Label htmlFor="isStarred">Đánh dấu sao</Label>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="outline" onClick={() => setShowCreateFolderDialog(false)}>
                Hủy
              </Button>
              <Button 
                onClick={handleCreateFolder}
                disabled={!folderName.trim() || createFolderMutation.isPending}
              >
                {createFolderMutation.isPending ? "Đang xử lý..." : (editingFolder ? "Cập nhật" : "Tạo thư mục")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Upload Dialog */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Files</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="file-upload">Chọn files</Label>
              <Input
                id="file-upload"
                type="file"
                multiple
                onChange={handleFileUpload}
                disabled={uploadFilesMutation.isPending}
              />
            </div>
            {uploadFilesMutation.isPending && (
              <div className="text-sm text-muted-foreground">
                Đang upload files...
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{previewFile?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {previewFile && (
              <div className="flex justify-center">
                {previewFile.fileType === 'image' ? (
                  <img 
                    src={`/api/media/public/${previewFile.id}`}
                    alt={previewFile.name}
                    className="max-w-full max-h-[60vh] object-contain"
                  />
                ) : previewFile.fileType === 'video' ? (
                  <video 
                    controls 
                    className="max-w-full max-h-[60vh]"
                    src={`/api/media/public/${previewFile.id}`}
                  />
                ) : previewFile.fileType === 'audio' ? (
                  <audio 
                    controls 
                    className="w-full"
                    src={`/api/media/public/${previewFile.id}`}
                  />
                ) : (
                  <div className="text-center py-8">
                    <div className="text-muted-foreground mb-4">
                      Không thể xem trước file này
                    </div>
                    <Button onClick={() => handleDownloadFile(previewFile.id)}>
                      <Download className="h-4 w-4 mr-2" />
                      Tải xuống
                    </Button>
                  </div>
                )}
              </div>
            )}
            {previewFile && (
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <strong>Kích thước:</strong> {formatFileSize(previewFile.fileSize)}
                </div>
                <div>
                  <strong>Loại:</strong> {previewFile.fileType}
                </div>
                <div>
                  <strong>Ngày upload:</strong> {previewFile.uploadedAt ? new Date(previewFile.uploadedAt).toLocaleString('vi-VN') : 'N/A'}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}