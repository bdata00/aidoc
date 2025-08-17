import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { insertDocumentSchema, type Document, type OrganizationUnit } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { DOCUMENT_TYPES, DOCUMENT_STATUS } from "@/lib/constants";
import { z } from "zod";

const documentFormSchema = insertDocumentSchema.extend({
  tagsInput: z.string().optional(),
});

type DocumentFormData = z.infer<typeof documentFormSchema>;

interface DocumentFormProps {
  document?: Document | null;
  organizationUnits: OrganizationUnit[];
  onSuccess: () => void;
}

export function DocumentForm({ document, organizationUnits, onSuccess }: DocumentFormProps) {
  const [tags, setTags] = useState<string[]>(document?.tags || []);
  const [tagInput, setTagInput] = useState("");
  const { toast } = useToast();

  const form = useForm<DocumentFormData>({
    resolver: zodResolver(documentFormSchema),
    defaultValues: {
      title: document?.title || "",
      description: document?.description || "",
      type: document?.type || "pdf",
      fileName: document?.fileName || "",
      filePath: document?.filePath || "",
      fileSize: document?.fileSize || 0,
      categoryId: document?.categoryId || null,
      organizationUnitId: document?.organizationUnitId || 1,
      status: document?.status || DOCUMENT_STATUS.DRAFT,
      metadata: document?.metadata || null,
      tagsInput: "",
    },
  });

  const createDocumentMutation = useMutation({
    mutationFn: async (data: Omit<DocumentFormData, 'tagsInput'>) => {
      const response = await apiRequest('POST', '/api/documents', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/documents'] });
      toast({
        title: "Thành công",
        description: "Đã tạo tài liệu mới",
      });
      onSuccess();
    },
    onError: () => {
      toast({
        title: "Lỗi",
        description: "Không thể tạo tài liệu",
        variant: "destructive",
      });
    },
  });

  const updateDocumentMutation = useMutation({
    mutationFn: async (data: Omit<DocumentFormData, 'tagsInput'>) => {
      const response = await apiRequest('PUT', `/api/documents/${document!.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/documents'] });
      toast({
        title: "Thành công",
        description: "Đã cập nhật tài liệu",
      });
      onSuccess();
    },
    onError: () => {
      toast({
        title: "Lỗi",
        description: "Không thể cập nhật tài liệu",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: DocumentFormData) => {
    const { tagsInput, ...documentData } = data;
    const submitData = {
      ...documentData,
      tags,
    };

    if (document) {
      updateDocumentMutation.mutate(submitData);
    } else {
      createDocumentMutation.mutate(submitData);
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleTagInputKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const isLoading = createDocumentMutation.isPending || updateDocumentMutation.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tiêu đề tài liệu *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Nhập tiêu đề tài liệu"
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
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Loại tài liệu *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn loại tài liệu" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value={DOCUMENT_TYPES.PDF}>Tài liệu PDF</SelectItem>
                    <SelectItem value={DOCUMENT_TYPES.DOC}>Tài liệu Word</SelectItem>
                    <SelectItem value={DOCUMENT_TYPES.IMAGE}>Album ảnh</SelectItem>
                    <SelectItem value={DOCUMENT_TYPES.VIDEO}>Video</SelectItem>
                    <SelectItem value={DOCUMENT_TYPES.AUDIO}>Audio</SelectItem>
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
                  placeholder="Nhập mô tả tài liệu"
                  rows={3}
                  {...field}
                  disabled={isLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="fileName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tên file *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Nhập tên file"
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
            name="filePath"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Đường dẫn file *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Nhập đường dẫn file"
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
            name="fileSize"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Kích thước file (bytes)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="Nhập kích thước file"
                    {...field}
                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="organizationUnitId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Đơn vị tổ chức *</FormLabel>
                <Select 
                  onValueChange={(value) => field.onChange(parseInt(value))} 
                  defaultValue={field.value?.toString()} 
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn đơn vị tổ chức" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {organizationUnits.map((unit) => (
                      <SelectItem key={unit.id} value={unit.id.toString()}>
                        {unit.name} (Cấp {unit.level})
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
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Trạng thái</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn trạng thái" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value={DOCUMENT_STATUS.DRAFT}>Bản nháp</SelectItem>
                  <SelectItem value={DOCUMENT_STATUS.PENDING}>Chờ duyệt</SelectItem>
                  <SelectItem value={DOCUMENT_STATUS.APPROVED}>Đã duyệt</SelectItem>
                  <SelectItem value={DOCUMENT_STATUS.PUBLISHED}>Đã xuất bản</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Tags Input */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Thẻ tag</label>
          <div className="flex space-x-2">
            <Input
              placeholder="Nhập tag và nhấn Enter"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={handleTagInputKeyPress}
              disabled={isLoading}
            />
            <Button type="button" onClick={addTag} disabled={isLoading}>
              Thêm
            </Button>
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {tags.map((tag, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                  {tag}
                  <X 
                    size={14} 
                    className="cursor-pointer" 
                    onClick={() => removeTag(tag)}
                  />
                </Badge>
              ))}
            </div>
          )}
        </div>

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
            {isLoading ? "Đang xử lý..." : document ? "Cập nhật" : "Tạo mới"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
