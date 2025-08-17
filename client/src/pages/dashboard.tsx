import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  FileText, CheckCircle, Clock, Users, 
  TrendingUp, Upload, Plus, Radio,
  Eye, Edit, Trash2, ChevronLeft, ChevronRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "wouter";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { DOCUMENT_STATUS_LABELS, DOCUMENT_TYPE_LABELS } from "@/lib/constants";

interface DashboardStats {
  totalDocuments: number;
  approvedDocuments: number;
  pendingDocuments: number;
  totalUsers: number;
  totalChannels: number;
  totalOrganizationUnits: number;
}

interface Activity {
  id: number;
  userId: number;
  action: string;
  resourceType: string;
  resourceId: number;
  details: string;
  createdAt: string;
}

export default function Dashboard() {
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Fetch dashboard stats
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ['/api/dashboard/stats'],
  });

  // Fetch recent activities
  const { data: activities, isLoading: activitiesLoading } = useQuery<Activity[]>({
    queryKey: ['/api/dashboard/activities'],
  });

  // Fetch documents for content management table
  const { data: documents, isLoading: documentsLoading } = useQuery({
    queryKey: ['/api/documents'],
  });

  const filteredDocuments = documents?.filter((doc: any) => 
    statusFilter === "all" || doc.status === statusFilter
  ) || [];

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'approved':
        return 'default';
      case 'pending':
        return 'secondary';
      case 'draft':
        return 'outline';
      case 'rejected':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'pdf':
        return 'bg-purple-100 text-purple-800';
      case 'image':
        return 'bg-green-100 text-green-800';
      case 'video':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'pdf':
        return <FileText className="text-purple-600" />;
      case 'image':
        return <TrendingUp className="text-green-600" />;
      case 'video':
        return <Radio className="text-red-600" />;
      default:
        return <FileText className="text-blue-600" />;
    }
  };

  return (
    <div className="py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-600">Tổng quan hệ thống quản lý thông tin THACO Group</p>
        </div>

        {/* Stats overview */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-blue rounded-md flex items-center justify-center">
                    <FileText className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Tài liệu</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {statsLoading ? <Skeleton className="h-6 w-16" /> : stats?.totalDocuments || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-green rounded-md flex items-center justify-center">
                    <CheckCircle className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Đã duyệt</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {statsLoading ? <Skeleton className="h-6 w-16" /> : stats?.approvedDocuments || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-blue rounded-md flex items-center justify-center">
                    <Clock className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Chờ duyệt</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {statsLoading ? <Skeleton className="h-6 w-16" /> : stats?.pendingDocuments || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-gray rounded-md flex items-center justify-center">
                    <Users className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Người dùng</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {statsLoading ? <Skeleton className="h-6 w-16" /> : stats?.totalUsers || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Recent activities */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Hoạt động gần đây</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activitiesLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="flex items-start space-x-3">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                      </div>
                    ))
                  ) : activities && activities.length > 0 ? (
                    activities.slice(0, 5).map((activity) => (
                      <div key={activity.id} className="flex items-start space-x-3">
                        <div className="flex-shrink-0">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src="https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" />
                            <AvatarFallback>U</AvatarFallback>
                          </Avatar>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900 truncate">
                            {activity.details}
                          </p>
                          <p className="text-sm text-gray-500 truncate">
                            {format(new Date(activity.createdAt), 'PPp', { locale: vi })}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">Chưa có hoạt động nào</p>
                  )}
                </div>
                {activities && activities.length > 5 && (
                  <div className="mt-4">
                    <Link href="/activities" className="text-sm font-medium text-thaco-blue hover:text-blue-500">
                      Xem tất cả hoạt động →
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick actions & Organization Structure */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Thao tác nhanh</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Link href="/documents/new">
                    <Button className="w-full bg-thaco-blue hover:bg-thaco-blue/90">
                      <Upload className="mr-2" size={16} />
                      Tải lên tài liệu
                    </Button>
                  </Link>
                  <Link href="/documents/new">
                    <Button variant="outline" className="w-full">
                      <Plus className="mr-2" size={16} />
                      Tạo nội dung mới
                    </Button>
                  </Link>
                  <Link href="/channels/new">
                    <Button variant="outline" className="w-full">
                      <Radio className="mr-2" size={16} />
                      Thêm kênh
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Organization Structure */}
            <Card>
              <CardHeader>
                <CardTitle>Cơ cấu tổ chức</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {/* Level 1 */}
                  <div className="border-l-4 border-thaco-blue pl-4">
                    <div className="font-medium text-gray-900">VPDH - Văn phòng điều hành</div>
                    <div className="text-sm text-gray-500">Cấp 1 - Trung ương</div>
                  </div>
                  
                  {/* Level 2 */}
                  <div className="ml-4 space-y-2">
                    <div className="border-l-4 border-thaco-green pl-4">
                      <div className="font-medium text-gray-700">Miền Bắc</div>
                      <div className="text-sm text-gray-500">Cấp 2 - Vùng miền</div>
                    </div>
                    <div className="border-l-4 border-thaco-green pl-4">
                      <div className="font-medium text-gray-700">Miền Nam</div>
                      <div className="text-sm text-gray-500">Cấp 2 - Vùng miền</div>
                    </div>
                    <div className="border-l-4 border-thaco-green pl-4">
                      <div className="font-medium text-gray-700">Khối Sản Xuất</div>
                      <div className="text-sm text-gray-500">Cấp 2 - Chức năng</div>
                    </div>
                  </div>

                  {/* Level 3 */}
                  <div className="ml-8 space-y-1">
                    <div className="border-l-4 border-thaco-gray pl-4">
                      <div className="text-sm font-medium text-gray-600">THACO AUTO Hải Phòng</div>
                      <div className="text-xs text-gray-400">Cấp 3 - Chi nhánh</div>
                    </div>
                    <div className="border-l-4 border-thaco-gray pl-4">
                      <div className="text-sm font-medium text-gray-600">THACO AUTO Bình Dương</div>
                      <div className="text-xs text-gray-400">Cấp 3 - Chi nhánh</div>
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <Link href="/organization" className="text-sm font-medium text-thaco-blue hover:text-blue-500">
                    Quản lý cơ cấu →
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Content Management Section */}
        <div className="mt-8">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Quản lý nội dung</CardTitle>
                <div className="flex space-x-3">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Tất cả trạng thái" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tất cả trạng thái</SelectItem>
                      <SelectItem value="draft">Bản nháp</SelectItem>
                      <SelectItem value="pending">Chờ duyệt</SelectItem>
                      <SelectItem value="approved">Đã duyệt</SelectItem>
                      <SelectItem value="published">Đã xuất bản</SelectItem>
                    </SelectContent>
                  </Select>
                  <Link href="/documents/new">
                    <Button className="bg-thaco-blue hover:bg-thaco-blue/90">
                      <Plus className="mr-2" size={16} />
                      Thêm nội dung
                    </Button>
                  </Link>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {documentsLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead>Tiêu đề</TableHead>
                        <TableHead>Loại</TableHead>
                        <TableHead>Người tạo</TableHead>
                        <TableHead>Trạng thái</TableHead>
                        <TableHead>Ngày tạo</TableHead>
                        <TableHead>Hành động</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredDocuments.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                            Không có tài liệu nào
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredDocuments.slice(0, 10).map((doc: any) => (
                          <TableRow key={doc.id}>
                            <TableCell>
                              <div className="flex items-center">
                                <div className="flex-shrink-0 h-10 w-10">
                                  <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                                    {getTypeIcon(doc.type)}
                                  </div>
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-gray-900">{doc.title}</div>
                                  <div className="text-sm text-gray-500">{doc.description}</div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge className={getTypeBadgeColor(doc.type)}>
                                {DOCUMENT_TYPE_LABELS[doc.type as keyof typeof DOCUMENT_TYPE_LABELS] || doc.type}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-gray-900">
                              Người tạo #{doc.authorId}
                            </TableCell>
                            <TableCell>
                              <Badge variant={getStatusBadgeVariant(doc.status)}>
                                {DOCUMENT_STATUS_LABELS[doc.status as keyof typeof DOCUMENT_STATUS_LABELS] || doc.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-gray-500">
                              {format(new Date(doc.createdAt), 'dd/MM/yyyy', { locale: vi })}
                            </TableCell>
                            <TableCell>
                              <div className="flex space-x-2">
                                <Button size="sm" variant="ghost">
                                  <Eye size={16} />
                                </Button>
                                <Button size="sm" variant="ghost">
                                  <Edit size={16} />
                                </Button>
                                <Button size="sm" variant="ghost">
                                  <Trash2 size={16} />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}

              {/* Pagination */}
              {filteredDocuments.length > 10 && (
                <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6 mt-4">
                  <div className="flex flex-1 justify-between sm:hidden">
                    <Button variant="outline" size="sm">
                      Trước
                    </Button>
                    <Button variant="outline" size="sm">
                      Sau
                    </Button>
                  </div>
                  <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-700">
                        Hiển thị <span className="font-medium">1</span> đến <span className="font-medium">10</span> của{" "}
                        <span className="font-medium">{filteredDocuments.length}</span> kết quả
                      </p>
                    </div>
                    <div>
                      <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                        <Button variant="outline" size="sm">
                          <ChevronLeft size={16} />
                        </Button>
                        <Button variant="outline" size="sm" className="bg-thaco-blue text-white">
                          1
                        </Button>
                        <Button variant="outline" size="sm">
                          2
                        </Button>
                        <Button variant="outline" size="sm">
                          3
                        </Button>
                        <Button variant="outline" size="sm">
                          <ChevronRight size={16} />
                        </Button>
                      </nav>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
