import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Edit, Trash2, Radio, Globe, Facebook, Youtube, Instagram, Twitter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChannelForm } from "@/components/forms/channel-form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CHANNEL_TYPE_LABELS } from "@/lib/constants";
import type { Channel, OrganizationUnit, User } from "@shared/schema";

export default function Channels() {
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { toast } = useToast();

  const { data: channels = [], isLoading } = useQuery<Channel[]>({
    queryKey: ['/api/channels'],
  });

  const { data: organizationUnits = [] } = useQuery<OrganizationUnit[]>({
    queryKey: ['/api/organization-units'],
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['/api/users'],
  });

  const deleteChannelMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest('DELETE', `/api/channels/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/channels'] });
      toast({
        title: "Thành công",
        description: "Đã xóa kênh truyền thông",
      });
    },
    onError: () => {
      toast({
        title: "Lỗi",
        description: "Không thể xóa kênh truyền thông",
        variant: "destructive",
      });
    },
  });

  const toggleChannelStatusMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: number; isActive: boolean }) => {
      await apiRequest('PUT', `/api/channels/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/channels'] });
      toast({
        title: "Thành công",
        description: "Đã cập nhật trạng thái kênh",
      });
    },
    onError: () => {
      toast({
        title: "Lỗi",
        description: "Không thể cập nhật trạng thái kênh",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (channel: Channel) => {
    setSelectedChannel(channel);
    setIsFormOpen(true);
  };

  const handleDelete = async (channel: Channel) => {
    if (confirm(`Bạn có chắc chắn muốn xóa kênh "${channel.name}"?`)) {
      deleteChannelMutation.mutate(channel.id);
    }
  };

  const handleToggleStatus = (channel: Channel) => {
    toggleChannelStatusMutation.mutate({
      id: channel.id,
      isActive: !channel.isActive,
    });
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setSelectedChannel(null);
  };

  const getOrganizationUnitName = (id: number | null) => {
    if (!id) return "Chưa phân công";
    const unit = organizationUnits.find(u => u.id === id);
    return unit?.name || "Không xác định";
  };

  const getResponsibleUserName = (id: number | null) => {
    if (!id) return "Chưa phân công";
    const user = users.find(u => u.id === id);
    return user?.fullName || "Không xác định";
  };

  const filteredChannels = channels.filter(channel => {
    const matchesSearch = channel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (channel.description && channel.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = typeFilter === "all" || channel.type === typeFilter;
    const matchesStatus = statusFilter === "all" || 
                         (statusFilter === "active" && channel.isActive) ||
                         (statusFilter === "inactive" && !channel.isActive);
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const getChannelIcon = (type: string) => {
    switch (type) {
      case 'website':
        return <Globe className="text-blue-600" size={16} />;
      case 'facebook':
        return <Facebook className="text-blue-600" size={16} />;
      case 'youtube':
        return <Youtube className="text-red-600" size={16} />;
      case 'instagram':
        return <Instagram className="text-pink-600" size={16} />;
      case 'twitter':
        return <Twitter className="text-blue-400" size={16} />;
      default:
        return <Radio className="text-gray-600" size={16} />;
    }
  };

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'website':
        return 'bg-blue-100 text-blue-800';
      case 'facebook':
        return 'bg-blue-100 text-blue-800';
      case 'youtube':
        return 'bg-red-100 text-red-800';
      case 'instagram':
        return 'bg-pink-100 text-pink-800';
      case 'twitter':
        return 'bg-sky-100 text-sky-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Page header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Quản lý kênh truyền thông</h1>
            <p className="mt-1 text-sm text-gray-600">Quản lý các kênh truyền thông và phương tiện truyền tải thông tin</p>
          </div>
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button 
                className="bg-thaco-blue hover:bg-thaco-blue/90"
                onClick={() => setSelectedChannel(null)}
              >
                <Plus className="mr-2" size={16} />
                Thêm kênh
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {selectedChannel ? "Chỉnh sửa kênh truyền thông" : "Thêm kênh truyền thông mới"}
                </DialogTitle>
              </DialogHeader>
              <ChannelForm 
                channel={selectedChannel} 
                organizationUnits={organizationUnits}
                users={users}
                onSuccess={handleFormSuccess}
              />
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="relative md:col-span-2">
                <Input
                  placeholder="Tìm kiếm kênh..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Lọc theo loại" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả loại</SelectItem>
                  <SelectItem value="website">Website</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="youtube">YouTube</SelectItem>
                  <SelectItem value="instagram">Instagram</SelectItem>
                  <SelectItem value="twitter">Twitter</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Lọc theo trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả trạng thái</SelectItem>
                  <SelectItem value="active">Đang hoạt động</SelectItem>
                  <SelectItem value="inactive">Đã vô hiệu hóa</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center text-sm text-gray-500">
                Hiển thị {filteredChannels.length} / {channels.length} kênh
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Channels table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead>Kênh truyền thông</TableHead>
                  <TableHead>Loại</TableHead>
                  <TableHead>Đơn vị phụ trách</TableHead>
                  <TableHead>Người phụ trách</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Ngày tạo</TableHead>
                  <TableHead>Hành động</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredChannels.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                      {isLoading ? "Đang tải..." : "Không có kênh truyền thông nào"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredChannels.map((channel) => (
                    <TableRow key={channel.id}>
                      <TableCell>
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center">
                              {getChannelIcon(channel.type)}
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{channel.name}</div>
                            <div className="text-sm text-gray-500">{channel.description}</div>
                            {channel.url && (
                              <div className="text-xs text-blue-600 hover:text-blue-800">
                                <a href={channel.url} target="_blank" rel="noopener noreferrer">
                                  {channel.url}
                                </a>
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getTypeBadgeColor(channel.type)}>
                          {CHANNEL_TYPE_LABELS[channel.type as keyof typeof CHANNEL_TYPE_LABELS] || channel.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-900">
                        {getOrganizationUnitName(channel.organizationUnitId)}
                      </TableCell>
                      <TableCell className="text-sm text-gray-900">
                        {getResponsibleUserName(channel.responsibleUserId)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={channel.isActive ? 'default' : 'secondary'}>
                          {channel.isActive ? "Hoạt động" : "Vô hiệu hóa"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {new Date(channel.createdAt).toLocaleDateString('vi-VN')}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => handleEdit(channel)}
                          >
                            <Edit size={16} />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => handleToggleStatus(channel)}
                            disabled={toggleChannelStatusMutation.isPending}
                          >
                            <Radio size={16} />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => handleDelete(channel)}
                            disabled={deleteChannelMutation.isPending}
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-5 mt-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-blue rounded-md flex items-center justify-center">
                    <Radio className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Tổng số kênh</p>
                  <p className="text-2xl font-semibold text-gray-900">{channels.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-green rounded-md flex items-center justify-center">
                    <Globe className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Website</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {channels.filter(c => c.type === 'website').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                    <Facebook className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Facebook</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {channels.filter(c => c.type === 'facebook').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-red-500 rounded-md flex items-center justify-center">
                    <Youtube className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">YouTube</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {channels.filter(c => c.type === 'youtube').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-gray rounded-md flex items-center justify-center">
                    <Radio className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Đang hoạt động</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {channels.filter(c => c.isActive).length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
