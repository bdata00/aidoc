import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CheckCircle, XCircle, Clock, Eye, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { APPROVAL_STATUS_LABELS } from "@/lib/constants";
import type { ApprovalWorkflow, Document, User } from "@shared/schema";

export default function Approval() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedWorkflow, setSelectedWorkflow] = useState<ApprovalWorkflow | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [comments, setComments] = useState("");
  const { toast } = useToast();

  const { data: workflows = [], isLoading } = useQuery<ApprovalWorkflow[]>({
    queryKey: ['/api/approval-workflows'],
  });

  const { data: documents = [] } = useQuery<Document[]>({
    queryKey: ['/api/documents'],
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['/api/users'],
  });

  const updateWorkflowMutation = useMutation({
    mutationFn: async ({ id, status, comments }: { id: number; status: string; comments?: string }) => {
      await apiRequest('PUT', `/api/approval-workflows/${id}`, { status, comments });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/approval-workflows'] });
      queryClient.invalidateQueries({ queryKey: ['/api/documents'] });
      toast({
        title: "Thành công",
        description: "Đã cập nhật trạng thái phê duyệt",
      });
      setIsDialogOpen(false);
      setComments("");
    },
    onError: () => {
      toast({
        title: "Lỗi",
        description: "Không thể cập nhật trạng thái phê duyệt",
        variant: "destructive",
      });
    },
  });

  const handleApprove = (workflow: ApprovalWorkflow) => {
    updateWorkflowMutation.mutate({
      id: workflow.id,
      status: 'approved',
      comments,
    });
  };

  const handleReject = (workflow: ApprovalWorkflow) => {
    if (!comments.trim()) {
      toast({
        title: "Lỗi",
        description: "Vui lòng nhập lý do từ chối",
        variant: "destructive",
      });
      return;
    }
    updateWorkflowMutation.mutate({
      id: workflow.id,
      status: 'rejected',
      comments,
    });
  };

  const openDialog = (workflow: ApprovalWorkflow) => {
    setSelectedWorkflow(workflow);
    setComments(workflow.comments || "");
    setIsDialogOpen(true);
  };

  const getDocumentTitle = (documentId: number) => {
    const document = documents.find(d => d.id === documentId);
    return document?.title || "Không xác định";
  };

  const getApproverName = (approverId: number) => {
    const user = users.find(u => u.id === approverId);
    return user?.fullName || "Không xác định";
  };

  const filteredWorkflows = workflows.filter(workflow => {
    const documentTitle = getDocumentTitle(workflow.documentId);
    const approverName = getApproverName(workflow.approverId);
    
    const matchesSearch = documentTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         approverName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || workflow.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'approved':
        return 'default';
      case 'pending':
        return 'secondary';
      case 'rejected':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="text-green-600" size={16} />;
      case 'pending':
        return <Clock className="text-yellow-600" size={16} />;
      case 'rejected':
        return <XCircle className="text-red-600" size={16} />;
      default:
        return <Clock className="text-gray-600" size={16} />;
    }
  };

  return (
    <div className="py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">Quy trình phê duyệt</h1>
          <p className="mt-1 text-sm text-gray-600">Quản lý và theo dõi quy trình phê duyệt tài liệu</p>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative md:col-span-2">
                <Input
                  placeholder="Tìm kiếm theo tài liệu hoặc người phê duyệt..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Lọc theo trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả trạng thái</SelectItem>
                  <SelectItem value="pending">Chờ duyệt</SelectItem>
                  <SelectItem value="approved">Đã duyệt</SelectItem>
                  <SelectItem value="rejected">Đã từ chối</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center text-sm text-gray-500">
                Hiển thị {filteredWorkflows.length} / {workflows.length} quy trình
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Approval workflows table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead>Tài liệu</TableHead>
                  <TableHead>Người phê duyệt</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Ngày tạo</TableHead>
                  <TableHead>Ngày phê duyệt</TableHead>
                  <TableHead>Hành động</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredWorkflows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      {isLoading ? "Đang tải..." : "Không có quy trình phê duyệt nào"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredWorkflows.map((workflow) => (
                    <TableRow key={workflow.id}>
                      <TableCell>
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                              <Eye className="text-blue-600" size={16} />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {getDocumentTitle(workflow.documentId)}
                            </div>
                            <div className="text-sm text-gray-500">ID: {workflow.documentId}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-900">
                        {getApproverName(workflow.approverId)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(workflow.status)}
                          <Badge variant={getStatusBadgeVariant(workflow.status)}>
                            {APPROVAL_STATUS_LABELS[workflow.status as keyof typeof APPROVAL_STATUS_LABELS] || workflow.status}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {new Date(workflow.createdAt).toLocaleDateString('vi-VN')}
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {workflow.approvedAt ? new Date(workflow.approvedAt).toLocaleDateString('vi-VN') : "-"}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => openDialog(workflow)}
                          >
                            <MessageSquare size={16} />
                          </Button>
                          {workflow.status === 'pending' && (
                            <>
                              <Button 
                                size="sm" 
                                variant="ghost"
                                className="text-green-600 hover:text-green-700"
                                onClick={() => {
                                  setSelectedWorkflow(workflow);
                                  setComments("");
                                  handleApprove(workflow);
                                }}
                                disabled={updateWorkflowMutation.isPending}
                              >
                                <CheckCircle size={16} />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="ghost"
                                className="text-red-600 hover:text-red-700"
                                onClick={() => openDialog(workflow)}
                              >
                                <XCircle size={16} />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Approval Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {selectedWorkflow?.status === 'pending' ? 'Phê duyệt tài liệu' : 'Chi tiết phê duyệt'}
              </DialogTitle>
            </DialogHeader>
            {selectedWorkflow && (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Tài liệu:</label>
                  <p className="text-sm text-gray-900">{getDocumentTitle(selectedWorkflow.documentId)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Người phê duyệt:</label>
                  <p className="text-sm text-gray-900">{getApproverName(selectedWorkflow.approverId)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Nhận xét:</label>
                  <Textarea
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Nhập nhận xét về tài liệu..."
                    rows={4}
                    disabled={selectedWorkflow.status !== 'pending'}
                  />
                </div>
                {selectedWorkflow.status === 'pending' && (
                  <div className="flex space-x-3">
                    <Button
                      className="bg-thaco-green hover:bg-thaco-green/90"
                      onClick={() => handleApprove(selectedWorkflow)}
                      disabled={updateWorkflowMutation.isPending}
                    >
                      <CheckCircle className="mr-2" size={16} />
                      Phê duyệt
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleReject(selectedWorkflow)}
                      disabled={updateWorkflowMutation.isPending}
                    >
                      <XCircle className="mr-2" size={16} />
                      Từ chối
                    </Button>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-4 mt-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-blue rounded-md flex items-center justify-center">
                    <Clock className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Tổng số quy trình</p>
                  <p className="text-2xl font-semibold text-gray-900">{workflows.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-blue rounded-md flex items-center justify-center">
                    <Clock className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Chờ duyệt</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {workflows.filter(w => w.status === 'pending').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-green rounded-md flex items-center justify-center">
                    <CheckCircle className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Đã duyệt</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {workflows.filter(w => w.status === 'approved').length}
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
                    <XCircle className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Đã từ chối</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {workflows.filter(w => w.status === 'rejected').length}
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
