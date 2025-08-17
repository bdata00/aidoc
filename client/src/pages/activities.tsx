import { useQuery } from "@tanstack/react-query";
import { 
  ArrowLeft, Eye, Edit, Trash2, ChevronLeft, ChevronRight 
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { useState } from "react";

interface Activity {
  id: number;
  userId: number;
  action: string;
  resourceType: string;
  resourceId: number;
  details: string;
  createdAt: string;
}

export default function Activities() {
  const [page, setPage] = useState(1);
  const itemsPerPage = 20;

  // Fetch all activities
  const { data: activities = [], isLoading: activitiesLoading } = useQuery<Activity[]>({
    queryKey: ['/api/dashboard/activities'],
  });

  const totalPages = Math.ceil(activities.length / itemsPerPage);
  const startIndex = (page - 1) * itemsPerPage;
  const paginatedActivities = activities.slice(startIndex, startIndex + itemsPerPage);

  const formatAction = (action: string) => {
    const actionMap: Record<string, string> = {
      'login': 'đăng nhập',
      'logout': 'đăng xuất',
      'create': 'tạo mới',
      'update': 'cập nhật',
      'delete': 'xóa',
      'upload': 'tải lên',
      'download': 'tải xuống',
      'view': 'xem',
      'approve': 'duyệt',
      'reject': 'từ chối'
    };
    return actionMap[action] || action;
  };

  const formatResourceType = (type: string) => {
    const typeMap: Record<string, string> = {
      'document': 'tài liệu',
      'user': 'người dùng',
      'organization': 'tổ chức',
      'channel': 'kênh',
      'media': 'media',
      'folder': 'thư mục'
    };
    return typeMap[type] || type;
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link href="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại Dashboard
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tất cả hoạt động</h1>
          <p className="text-gray-600">Xem toàn bộ lịch sử hoạt động trong hệ thống</p>
        </div>
      </div>

      {/* Activities List */}
      <Card>
        <CardHeader>
          <CardTitle>Hoạt động gần đây</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activitiesLoading ? (
              Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="flex items-start space-x-3 p-4 border-b">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))
            ) : paginatedActivities.length > 0 ? (
              paginatedActivities.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 p-4 border-b last:border-b-0">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">
                      <span className="font-medium">User #{activity.userId}</span>
                      {' đã '}
                      <span className="font-medium">{formatAction(activity.action)}</span>
                      {' '}
                      <span className="text-gray-600">{formatResourceType(activity.resourceType)}</span>
                      {activity.resourceId && (
                        <span className="text-gray-600"> #{activity.resourceId}</span>
                      )}
                    </p>
                    {activity.details && (
                      <p className="text-sm text-gray-500 mt-1 truncate">
                        {activity.details}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {format(new Date(activity.createdAt), "dd/MM/yyyy HH:mm", { locale: vi })}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 text-center py-8">Chưa có hoạt động nào</p>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t">
              <div className="text-sm text-gray-500">
                Hiển thị {startIndex + 1}-{Math.min(startIndex + itemsPerPage, activities.length)} trong {activities.length} hoạt động
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Trước
                </Button>
                <span className="text-sm text-gray-500">
                  Trang {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                >
                  Sau
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}