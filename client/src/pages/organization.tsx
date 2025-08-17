import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Edit, Trash2, Building } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { OrganizationForm } from "@/components/forms/organization-form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { OrganizationUnit } from "@shared/schema";

export default function Organization() {
  const [selectedUnit, setSelectedUnit] = useState<OrganizationUnit | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { toast } = useToast();

  const { data: units = [], isLoading } = useQuery<OrganizationUnit[]>({
    queryKey: ['/api/organization-units'],
  });

  const deleteUnitMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest('DELETE', `/api/organization-units/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/organization-units'] });
      toast({
        title: "Thành công",
        description: "Đã xóa đơn vị tổ chức",
      });
    },
    onError: () => {
      toast({
        title: "Lỗi",
        description: "Không thể xóa đơn vị tổ chức",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (unit: OrganizationUnit) => {
    setSelectedUnit(unit);
    setIsFormOpen(true);
  };

  const handleDelete = async (unit: OrganizationUnit) => {
    if (confirm(`Bạn có chắc chắn muốn xóa đơn vị "${unit.name}"?`)) {
      deleteUnitMutation.mutate(unit.id);
    }
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setSelectedUnit(null);
  };

  const getUnitsTreeByLevel = () => {
    const level1 = units.filter(unit => unit.level === 1);
    const level2 = units.filter(unit => unit.level === 2);
    const level3 = units.filter(unit => unit.level === 3);
    
    return { level1, level2, level3 };
  };

  const { level1, level2, level3 } = getUnitsTreeByLevel();

  const getLevelBadgeColor = (level: number) => {
    switch (level) {
      case 1:
        return "bg-thaco-blue text-white";
      case 2:
        return "bg-thaco-green text-white";
      case 3:
        return "bg-thaco-gray text-white";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getUnitsByParent = (parentId: number) => {
    return units.filter(unit => unit.parentId === parentId);
  };

  return (
    <div className="py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Page header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Quản lý đơn vị tổ chức</h1>
            <p className="mt-1 text-sm text-gray-600">Quản lý cơ cấu tổ chức 3 cấp của THACO Group</p>
          </div>
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button 
                className="bg-thaco-blue hover:bg-thaco-blue/90"
                onClick={() => setSelectedUnit(null)}
              >
                <Plus className="mr-2" size={16} />
                Thêm đơn vị
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {selectedUnit ? "Chỉnh sửa đơn vị tổ chức" : "Thêm đơn vị tổ chức mới"}
                </DialogTitle>
              </DialogHeader>
              <OrganizationForm 
                unit={selectedUnit} 
                units={units}
                onSuccess={handleFormSuccess}
              />
            </DialogContent>
          </Dialog>
        </div>

        {/* Organization hierarchy visualization */}
        <div className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Cơ cấu tổ chức</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Level 1 */}
                {level1.map((unit) => (
                  <div key={unit.id} className="space-y-4">
                    <div className="flex items-center justify-between p-4 border border-thaco-blue rounded-lg bg-blue-50">
                      <div className="flex items-center space-x-3">
                        <Building className="text-thaco-blue" size={20} />
                        <div>
                          <h3 className="font-semibold text-gray-900">{unit.name}</h3>
                          <p className="text-sm text-gray-600">{unit.description}</p>
                          <Badge className={getLevelBadgeColor(unit.level)}>
                            Cấp {unit.level}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline" onClick={() => handleEdit(unit)}>
                          <Edit size={16} />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => handleDelete(unit)}
                          disabled={deleteUnitMutation.isPending}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </div>

                    {/* Level 2 - Children of this Level 1 unit */}
                    <div className="ml-8 space-y-3">
                      {getUnitsByParent(unit.id).map((level2Unit) => (
                        <div key={level2Unit.id} className="space-y-3">
                          <div className="flex items-center justify-between p-3 border border-thaco-green rounded-lg bg-green-50">
                            <div className="flex items-center space-x-3">
                              <Building className="text-thaco-green" size={18} />
                              <div>
                                <h4 className="font-medium text-gray-900">{level2Unit.name}</h4>
                                <p className="text-sm text-gray-600">{level2Unit.description}</p>
                                <Badge className={getLevelBadgeColor(level2Unit.level)}>
                                  Cấp {level2Unit.level}
                                </Badge>
                              </div>
                            </div>
                            <div className="flex space-x-2">
                              <Button size="sm" variant="outline" onClick={() => handleEdit(level2Unit)}>
                                <Edit size={14} />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                onClick={() => handleDelete(level2Unit)}
                                disabled={deleteUnitMutation.isPending}
                              >
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          </div>

                          {/* Level 3 - Children of this Level 2 unit */}
                          <div className="ml-8 space-y-2">
                            {getUnitsByParent(level2Unit.id).map((level3Unit) => (
                              <div key={level3Unit.id} className="flex items-center justify-between p-3 border border-thaco-gray rounded-lg bg-gray-50">
                                <div className="flex items-center space-x-3">
                                  <Building className="text-thaco-gray" size={16} />
                                  <div>
                                    <h5 className="font-medium text-gray-900">{level3Unit.name}</h5>
                                    <p className="text-sm text-gray-600">{level3Unit.description}</p>
                                    <Badge className={getLevelBadgeColor(level3Unit.level)}>
                                      Cấp {level3Unit.level}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="flex space-x-2">
                                  <Button size="sm" variant="outline" onClick={() => handleEdit(level3Unit)}>
                                    <Edit size={14} />
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    onClick={() => handleDelete(level3Unit)}
                                    disabled={deleteUnitMutation.isPending}
                                  >
                                    <Trash2 size={14} />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {level1.length === 0 && !isLoading && (
                  <div className="text-center py-8 text-gray-500">
                    <Building size={48} className="mx-auto mb-4 text-gray-400" />
                    <p>Chưa có đơn vị tổ chức nào</p>
                    <p className="text-sm mt-2">Nhấn "Thêm đơn vị" để tạo đơn vị tổ chức đầu tiên</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-blue rounded-md flex items-center justify-center">
                    <span className="text-white font-semibold">1</span>
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Cấp 1 (Trung ương)</p>
                  <p className="text-2xl font-semibold text-gray-900">{level1.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-green rounded-md flex items-center justify-center">
                    <span className="text-white font-semibold">2</span>
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Cấp 2 (Vùng/Khối)</p>
                  <p className="text-2xl font-semibold text-gray-900">{level2.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-gray rounded-md flex items-center justify-center">
                    <span className="text-white font-semibold">3</span>
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Cấp 3 (Chi nhánh)</p>
                  <p className="text-2xl font-semibold text-gray-900">{level3.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
