import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FileText, Download, Calendar, Filter, BarChart3, TrendingUp, Users, Building } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DatePickerWithRange } from "@/components/ui/date-picker";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { vi } from 'date-fns/locale';
import type { Document, User, OrganizationUnit, Channel, MediaContent, ActivityLog } from "@shared/schema";

export default function Reports() {
  const [reportType, setReportType] = useState<string>("documents");
  const [timeRange, setTimeRange] = useState<string>("30d");
  const [organizationFilter, setOrganizationFilter] = useState<string>("all");

  const { data: documents = [] } = useQuery<Document[]>({
    queryKey: ['/api/documents'],
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['/api/users'],
  });

  const { data: organizationUnits = [] } = useQuery<OrganizationUnit[]>({
    queryKey: ['/api/organization-units'],
  });

  const { data: channels = [] } = useQuery<Channel[]>({
    queryKey: ['/api/channels'],
  });

  const { data: mediaContent = [] } = useQuery<MediaContent[]>({
    queryKey: ['/api/media-content'],
  });

  const { data: activities = [] } = useQuery<ActivityLog[]>({
    queryKey: ['/api/activity-logs'],
  });

  const getDocumentReportData = () => {
    const statusData = [
      { name: 'Bản nháp', value: documents.filter(d => d.status === 'draft').length, color: '#94A3B8' },
      { name: 'Chờ duyệt', value: documents.filter(d => d.status === 'pending').length, color: '#F59E0B' },
      { name: 'Đã duyệt', value: documents.filter(d => d.status === 'approved').length, color: '#059669' },
      { name: 'Đã xuất bản', value: documents.filter(d => d.status === 'published').length, color: '#1E40AF' },
      { name: 'Đã từ chối', value: documents.filter(d => d.status === 'rejected').length, color: '#DC2626' },
    ];

    const typeData = [
      { name: 'PDF', value: documents.filter(d => d.type === 'pdf').length },
      { name: 'Word', value: documents.filter(d => d.type === 'doc').length },
      { name: 'Hình ảnh', value: documents.filter(d => d.type === 'image').length },
      { name: 'Video', value: documents.filter(d => d.type === 'video').length },
      { name: 'Audio', value: documents.filter(d => d.type === 'audio').length },
    ];

    // Document creation trend over last 7 days
    const trendData = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dayDocs = documents.filter(doc => {
        const docDate = new Date(doc.createdAt);
        return docDate.toDateString() === date.toDateString();
      });
      
      trendData.push({
        date: format(date, 'dd/MM', { locale: vi }),
        documents: dayDocs.length,
        approved: dayDocs.filter(d => d.status === 'approved').length,
        pending: dayDocs.filter(d => d.status === 'pending').length,
      });
    }

    return { statusData, typeData, trendData };
  };

  const getUserReportData = () => {
    const roleData = [
      { name: 'Quản trị viên tối cao', value: users.filter(u => u.role === 'super_admin').length },
      { name: 'Quản trị viên vùng', value: users.filter(u => u.role === 'region_admin').length },
      { name: 'Quản trị viên đơn vị', value: users.filter(u => u.role === 'unit_admin').length },
      { name: 'Biên tập viên', value: users.filter(u => u.role === 'editor').length },
      { name: 'Người xem', value: users.filter(u => u.role === 'viewer').length },
    ];

    const statusData = [
      { name: 'Hoạt động', value: users.filter(u => u.isActive).length, color: '#059669' },
      { name: 'Vô hiệu hóa', value: users.filter(u => !u.isActive).length, color: '#DC2626' },
    ];

    // User activity by organization unit
    const ouData = organizationUnits.map(ou => ({
      name: ou.name,
      users: users.filter(u => u.organizationUnitId === ou.id).length,
      level: ou.level,
    }));

    return { roleData, statusData, ouData };
  };

  const getChannelReportData = () => {
    const typeData = [
      { name: 'Website', value: channels.filter(c => c.type === 'website').length },
      { name: 'Facebook', value: channels.filter(c => c.type === 'facebook').length },
      { name: 'YouTube', value: channels.filter(c => c.type === 'youtube').length },
      { name: 'Instagram', value: channels.filter(c => c.type === 'instagram').length },
      { name: 'Twitter', value: channels.filter(c => c.type === 'twitter').length },
    ];

    const statusData = [
      { name: 'Hoạt động', value: channels.filter(c => c.isActive).length, color: '#059669' },
      { name: 'Vô hiệu hóa', value: channels.filter(c => !c.isActive).length, color: '#DC2626' },
    ];

    return { typeData, statusData };
  };

  const getActivityReportData = () => {
    // Activity trend over last 7 days
    const trendData = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dayActivities = activities.filter(activity => {
        const activityDate = new Date(activity.createdAt);
        return activityDate.toDateString() === date.toDateString();
      });
      
      trendData.push({
        date: format(date, 'dd/MM', { locale: vi }),
        activities: dayActivities.length,
        creates: dayActivities.filter(a => a.action === 'create').length,
        updates: dayActivities.filter(a => a.action === 'update').length,
        deletes: dayActivities.filter(a => a.action === 'delete').length,
      });
    }

    const actionData = [
      { name: 'Tạo mới', value: activities.filter(a => a.action === 'create').length },
      { name: 'Cập nhật', value: activities.filter(a => a.action === 'update').length },
      { name: 'Xóa', value: activities.filter(a => a.action === 'delete').length },
      { name: 'Đăng nhập', value: activities.filter(a => a.action === 'login').length },
    ];

    return { trendData, actionData };
  };

  const handleExportReport = () => {
    // In a real implementation, this would generate and download a report file
    alert('Tính năng xuất báo cáo sẽ được triển khai');
  };

  const documentReport = getDocumentReportData();
  const userReport = getUserReportData();
  const channelReport = getChannelReportData();
  const activityReport = getActivityReportData();

  const COLORS = ['#1E40AF', '#059669', '#F59E0B', '#DC2626', '#64748B'];

  return (
    <div className="py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Page header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Báo cáo & Thống kê</h1>
            <p className="mt-1 text-sm text-gray-600">Xem và xuất báo cáo chi tiết về hoạt động hệ thống</p>
          </div>
          <Button 
            className="bg-thaco-blue hover:bg-thaco-blue/90"
            onClick={handleExportReport}
          >
            <Download className="mr-2" size={16} />
            Xuất báo cáo
          </Button>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue placeholder="Loại báo cáo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="documents">Báo cáo tài liệu</SelectItem>
                  <SelectItem value="users">Báo cáo người dùng</SelectItem>
                  <SelectItem value="channels">Báo cáo kênh truyền thông</SelectItem>
                  <SelectItem value="activities">Báo cáo hoạt động</SelectItem>
                </SelectContent>
              </Select>
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger>
                  <SelectValue placeholder="Khoảng thời gian" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">7 ngày qua</SelectItem>
                  <SelectItem value="30d">30 ngày qua</SelectItem>
                  <SelectItem value="90d">90 ngày qua</SelectItem>
                  <SelectItem value="1y">1 năm qua</SelectItem>
                </SelectContent>
              </Select>
              <Select value={organizationFilter} onValueChange={setOrganizationFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Lọc theo đơn vị" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả đơn vị</SelectItem>
                  {organizationUnits.map((ou) => (
                    <SelectItem key={ou.id} value={ou.id.toString()}>{ou.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex items-center text-sm text-gray-500">
                <Calendar className="mr-2" size={16} />
                Cập nhật: {format(new Date(), 'dd/MM/yyyy HH:mm', { locale: vi })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-blue rounded-md flex items-center justify-center">
                    <FileText className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Tổng tài liệu</p>
                  <p className="text-2xl font-semibold text-gray-900">{documents.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-green rounded-md flex items-center justify-center">
                    <Users className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Tổng người dùng</p>
                  <p className="text-2xl font-semibold text-gray-900">{users.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-gray rounded-md flex items-center justify-center">
                    <Building className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Đơn vị tổ chức</p>
                  <p className="text-2xl font-semibold text-gray-900">{organizationUnits.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                    <BarChart3 className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Tổng hoạt động</p>
                  <p className="text-2xl font-semibold text-gray-900">{activities.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="documents" value={reportType} onValueChange={setReportType} className="space-y-6">
          <TabsList>
            <TabsTrigger value="documents">Tài liệu</TabsTrigger>
            <TabsTrigger value="users">Người dùng</TabsTrigger>
            <TabsTrigger value="channels">Kênh truyền thông</TabsTrigger>
            <TabsTrigger value="activities">Hoạt động</TabsTrigger>
          </TabsList>

          <TabsContent value="documents" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Phân bố theo trạng thái</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={documentReport.statusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {documentReport.statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Phân bố theo loại tài liệu</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={documentReport.typeData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#1E40AF" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Xu hướng tạo tài liệu (7 ngày qua)</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={documentReport.trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="documents" stroke="#1E40AF" name="Tổng tài liệu" />
                    <Line type="monotone" dataKey="approved" stroke="#059669" name="Đã duyệt" />
                    <Line type="monotone" dataKey="pending" stroke="#F59E0B" name="Chờ duyệt" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Phân bố theo vai trò</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={userReport.roleData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#059669" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Trạng thái người dùng</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={userReport.statusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {userReport.statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Người dùng theo đơn vị tổ chức</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={userReport.ouData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="users" fill="#64748B" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="channels" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Phân bố theo loại kênh</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={channelReport.typeData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#1E40AF" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Trạng thái kênh</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={channelReport.statusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {channelReport.statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="activities" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Xu hướng hoạt động (7 ngày qua)</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={activityReport.trendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="activities" stroke="#1E40AF" name="Tổng hoạt động" />
                      <Line type="monotone" dataKey="creates" stroke="#059669" name="Tạo mới" />
                      <Line type="monotone" dataKey="updates" stroke="#F59E0B" name="Cập nhật" />
                      <Line type="monotone" dataKey="deletes" stroke="#DC2626" name="Xóa" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Phân bố theo loại hoạt động</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={activityReport.actionData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {activityReport.actionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
