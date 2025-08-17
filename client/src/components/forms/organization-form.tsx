import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { insertOrganizationUnitSchema, type OrganizationUnit } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { z } from "zod";

type OrganizationFormData = z.infer<typeof insertOrganizationUnitSchema>;

interface OrganizationFormProps {
  unit?: OrganizationUnit | null;
  units: OrganizationUnit[];
  onSuccess: () => void;
}

export function OrganizationForm({ unit, units, onSuccess }: OrganizationFormProps) {
  const { toast } = useToast();

  const form = useForm<OrganizationFormData>({
    resolver: zodResolver(insertOrganizationUnitSchema),
    defaultValues: {
      name: unit?.name || "",
      code: unit?.code || "",
      level: unit?.level || 1,
      parentId: unit?.parentId || null,
      managerId: unit?.managerId || null,
      description: unit?.description || "",
      isActive: unit?.isActive ?? true,
    },
  });

  const createUnitMutation = useMutation({
    mutationFn: async (data: OrganizationFormData) => {
      const response = await apiRequest('POST', '/api/organization-units', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/organization-units'] });
      toast({
        title: "Thành công",
        description: "Đã tạo đơn vị tổ chức mới",
      });
      onSuccess();
    },
    onError: () => {
      toast({
        title: "Lỗi",
        description: "Không thể tạo đơn vị tổ chức",
        variant: "destructive",
      });
    },
  });

  const updateUnitMutation = useMutation({
    mutationFn: async (data: OrganizationFormData) => {
      const response = await apiRequest('PUT', `/api/organization-units/${unit!.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/organization-units'] });
      toast({
        title: "Thành công",
        description: "Đã cập nhật đơn vị tổ chức",
      });
      onSuccess();
    },
    onError: () => {
      toast({
        title: "Lỗi",
        description: "Không thể cập nhật đơn vị tổ chức",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: OrganizationFormData) => {
    if (unit) {
      updateUnitMutation.mutate(data);
    } else {
      createUnitMutation.mutate(data);
    }
  };

  const selectedLevel = form.watch("level");
  
  // Filter available parent units based on selected level
  const availableParents = units.filter(u => {
    if (selectedLevel === 1) return false; // Level 1 has no parent
    if (selectedLevel === 2) return u.level === 1; // Level 2 can only have Level 1 parents
    if (selectedLevel === 3) return u.level === 2; // Level 3 can only have Level 2 parents
    return false;
  });

  const isLoading = createUnitMutation.isPending || updateUnitMutation.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tên đơn vị *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Nhập tên đơn vị tổ chức"
                    {...field}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mã đơn vị *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Nhập mã đơn vị (VD: VPDH, MB, MN)"
                    {...field}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="level"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cấp độ *</FormLabel>
                <Select 
                  onValueChange={(value) => {
                    field.onChange(parseInt(value));
                    // Reset parent when level changes
                    form.setValue("parentId", null);
                  }} 
                  defaultValue={field.value?.toString()} 
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn cấp độ" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="1">Cấp 1 - Trung ương</SelectItem>
                    <SelectItem value="2">Cấp 2 - Vùng miền/Khối</SelectItem>
                    <SelectItem value="3">Cấp 3 - Chi nhánh</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="parentId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Đơn vị cha</FormLabel>
                <Select 
                  onValueChange={(value) => field.onChange(value === "none" ? null : parseInt(value))} 
                  defaultValue={field.value?.toString() || "none"}
                  disabled={isLoading || selectedLevel === 1}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn đơn vị cha" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">Không có đơn vị cha</SelectItem>
                    {availableParents.map((parentUnit) => (
                      <SelectItem key={parentUnit.id} value={parentUnit.id.toString()}>
                        {parentUnit.name} - {parentUnit.code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mô tả</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Nhập mô tả về đơn vị tổ chức"
                  rows={3}
                  {...field}
                  disabled={isLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Trạng thái hoạt động</FormLabel>
                <div className="text-sm text-muted-foreground">
                  Đơn vị này có đang hoạt động không?
                </div>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={isLoading}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-3">
          <Button
            type="button"
            variant="outline"
            onClick={onSuccess}
            disabled={isLoading}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            className="bg-thaco-blue hover:bg-thaco-blue/90"
            disabled={isLoading}
          >
            {isLoading ? "Đang xử lý..." : unit ? "Cập nhật" : "Tạo mới"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
