import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { insertChannelSchema, type Channel, type OrganizationUnit, type User } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CHANNEL_TYPES, CHANNEL_TYPE_LABELS } from "@/lib/constants";
import { z } from "zod";

type ChannelFormData = z.infer<typeof insertChannelSchema>;

interface ChannelFormProps {
  channel?: Channel | null;
  organizationUnits: OrganizationUnit[];
  users: User[];
  onSuccess: () => void;
}

export function ChannelForm({ channel, organizationUnits, users, onSuccess }: ChannelFormProps) {
  const { toast } = useToast();

  const form = useForm<ChannelFormData>({
    resolver: zodResolver(insertChannelSchema),
    defaultValues: {
      name: channel?.name || "",
      type: channel?.type || CHANNEL_TYPES.WEBSITE,
      url: channel?.url || "",
      description: channel?.description || "",
      responsibleUserId: channel?.responsibleUserId || null,
      organizationUnitId: channel?.organizationUnitId || null,
      region: channel?.region || "",
      platform: channel?.platform || "",
      category: channel?.category || "",
      isActive: channel?.isActive ?? true,
      metrics: channel?.metrics || null,
    },
  });

  const createChannelMutation = useMutation({
    mutationFn: async (data: ChannelFormData) => {
      const response = await apiRequest('POST', '/api/channels', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/channels'] });
      toast({
        title: "Thành công",
        description: "Đã tạo kênh truyền thông mới",
      });
      onSuccess();
    },
    onError: () => {
      toast({
        title: "Lỗi",
        description: "Không thể tạo kênh truyền thông",
        variant: "destructive",
      });
    },
  });

  const updateChannelMutation = useMutation({
    mutationFn: async (data: ChannelFormData) => {
      const response = await apiRequest('PUT', `/api/channels/${channel!.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/channels'] });
      toast({
        title: "Thành công",
        description: "Đã cập nhật kênh truyền thông",
      });
      onSuccess();
    },
    onError: () => {
      toast({
        title: "Lỗi",
        description: "Không thể cập nhật kênh truyền thông",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: ChannelFormData) => {
    if (channel) {
      updateChannelMutation.mutate(data);
    } else {
      createChannelMutation.mutate(data);
    }
  };

  const selectedType = form.watch("type");

  const getUrlPlaceholder = (type: string) => {
    switch (type) {
      case CHANNEL_TYPES.WEBSITE:
        return "https://thaco.com.vn";
      case CHANNEL_TYPES.FACEBOOK:
        return "https://facebook.com/thaco";
      case CHANNEL_TYPES.YOUTUBE:
        return "https://youtube.com/@thaco";
      case CHANNEL_TYPES.INSTAGRAM:
        return "https://instagram.com/thaco";
      case CHANNEL_TYPES.TWITTER:
        return "https://twitter.com/thaco";
      default:
        return "https://example.com";
    }
  };

  const isLoading = createChannelMutation.isPending || updateChannelMutation.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tên kênh *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Nhập tên kênh truyền thông"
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
                <FormLabel>Loại kênh *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn loại kênh" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value={CHANNEL_TYPES.WEBSITE}>{CHANNEL_TYPE_LABELS[CHANNEL_TYPES.WEBSITE]}</SelectItem>
                    <SelectItem value={CHANNEL_TYPES.FACEBOOK}>{CHANNEL_TYPE_LABELS[CHANNEL_TYPES.FACEBOOK]}</SelectItem>
                    <SelectItem value={CHANNEL_TYPES.YOUTUBE}>{CHANNEL_TYPE_LABELS[CHANNEL_TYPES.YOUTUBE]}</SelectItem>
                    <SelectItem value={CHANNEL_TYPES.INSTAGRAM}>{CHANNEL_TYPE_LABELS[CHANNEL_TYPES.INSTAGRAM]}</SelectItem>
                    <SelectItem value={CHANNEL_TYPES.TWITTER}>{CHANNEL_TYPE_LABELS[CHANNEL_TYPES.TWITTER]}</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>URL kênh</FormLabel>
              <FormControl>
                <Input
                  placeholder={getUrlPlaceholder(selectedType)}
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
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mô tả</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Nhập mô tả về kênh truyền thông"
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
            name="organizationUnitId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Đơn vị phụ trách</FormLabel>
                <Select 
                  onValueChange={(value) => field.onChange(value === "none" ? null : parseInt(value))} 
                  defaultValue={field.value?.toString() || "none"}
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn đơn vị phụ trách" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">Chưa phân công</SelectItem>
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

          <FormField
            control={form.control}
            name="responsibleUserId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Người phụ trách</FormLabel>
                <Select 
                  onValueChange={(value) => field.onChange(value === "none" ? null : parseInt(value))} 
                  defaultValue={field.value?.toString() || "none"}
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn người phụ trách" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">Chưa phân công</SelectItem>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id.toString()}>
                        {user.fullName} ({user.username})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="region"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Vùng miền</FormLabel>
                <FormControl>
                  <Input
                    placeholder="VD: Miền Bắc, Miền Nam"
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
            name="platform"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nền tảng</FormLabel>
                <FormControl>
                  <Input
                    placeholder="VD: Social Media, Web"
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
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Danh mục</FormLabel>
                <FormControl>
                  <Input
                    placeholder="VD: Marketing, Corporate"
                    {...field}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Trạng thái hoạt động</FormLabel>
                <div className="text-sm text-muted-foreground">
                  Kênh này có đang hoạt động không?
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
            {isLoading ? "Đang xử lý..." : channel ? "Cập nhật" : "Tạo mới"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
