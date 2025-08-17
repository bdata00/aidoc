import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Copy, X, Users, Globe, Mail } from "lucide-react";

interface User {
  id: number;
  fullName: string;
  email: string;
  username: string;
}

interface Share {
  id: number;
  resourceType: string;
  resourceId: number;
  sharedByUserId: number;
  sharedWithUserId?: number;
  sharedWithEmail?: string;
  permission: string;
  shareToken?: string;
  isPublic: boolean;
  createdAt: string;
  sharedWithUser?: {
    id: number;
    fullName: string;
    email: string;
  };
}

interface ShareDialogProps {
  isOpen: boolean;
  onClose: () => void;
  resourceType: string;
  resourceId: number;
  resourceName: string;
}

export function ShareDialog({ 
  isOpen, 
  onClose, 
  resourceType, 
  resourceId, 
  resourceName 
}: ShareDialogProps) {
  const [shareInput, setShareInput] = useState("");
  const [permission, setPermission] = useState("viewer");
  const [searchQuery, setSearchQuery] = useState("");
  const [isPublicEnabled, setIsPublicEnabled] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get auth token
  const getToken = () => localStorage.getItem('token');

  // Fetch existing shares
  const { data: shares = [], refetch: refetchShares } = useQuery({
    queryKey: ['shares', resourceType, resourceId],
    queryFn: async () => {
      const token = getToken();
      const response = await fetch(`/api/shares?resourceType=${resourceType}&resourceId=${resourceId}`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      if (!response.ok) {
        if (response.status === 401) throw new Error('Unauthorized');
        throw new Error('Failed to fetch shares');
      }
      return response.json();
    },
    enabled: isOpen
  });

  // Fetch public share
  const { data: publicShare, refetch: refetchPublicShare } = useQuery({
    queryKey: ['publicShare', resourceType, resourceId],
    queryFn: async () => {
      const token = getToken();
      const response = await fetch(`/api/shares/public?resourceType=${resourceType}&resourceId=${resourceId}`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      if (response.status === 404) return null;
      if (!response.ok) {
        if (response.status === 401) throw new Error('Unauthorized');
        throw new Error('Failed to fetch public share');
      }
      return response.json();
    },
    enabled: isOpen
  });

  // Search users
  const { data: searchResults = [] } = useQuery({
    queryKey: ['userSearch', searchQuery],
    queryFn: async () => {
      if (!searchQuery.trim()) return [];
      const token = getToken();
      const response = await fetch(`/api/users/search?q=${encodeURIComponent(searchQuery)}`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      if (!response.ok) throw new Error('Failed to search users');
      return response.json();
    },
    enabled: searchQuery.length > 0
  });

  // Create share mutation
  const createShareMutation = useMutation({
    mutationFn: async (data: {
      resourceType: string;
      resourceId: number;
      sharedWithEmail?: string;
      sharedWithUserId?: number;
      permission: string;
    }) => {
      const token = getToken();
      const response = await fetch('/api/shares', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create share');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Thành công",
        description: "Chia sẻ đã được tạo",
      });
      setShareInput("");
      refetchShares();
    },
    onError: (error: any) => {
      toast({
        title: "Lỗi",
        description: error.message || "Không thể tạo chia sẻ",
        variant: "destructive",
      });
    }
  });

  // Create public share mutation
  const createPublicShareMutation = useMutation({
    mutationFn: async () => {
      const token = getToken();
      const response = await fetch('/api/shares/public', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ resourceType, resourceId })
      });
      if (!response.ok) throw new Error('Failed to create public share');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Thành công",
        description: "Đã tạo đường dẫn chia sẻ công khai",
      });
      refetchPublicShare();
    },
    onError: (error: any) => {
      toast({
        title: "Lỗi",
        description: error.message || "Không thể tạo chia sẻ công khai",
        variant: "destructive",
      });
    }
  });

  // Delete share mutation
  const deleteShareMutation = useMutation({
    mutationFn: async (shareId: number) => {
      const token = getToken();
      const response = await fetch(`/api/shares/${shareId}`, {
        method: 'DELETE',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      if (!response.ok) throw new Error('Failed to delete share');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Thành công",
        description: "Đã xóa chia sẻ",
      });
      refetchShares();
    },
    onError: (error: any) => {
      toast({
        title: "Lỗi", 
        description: error.message || "Không thể xóa chia sẻ",
        variant: "destructive",
      });
    }
  });

  const handleCreateShare = () => {
    if (!shareInput.trim()) return;

    // Check if it's an email
    const isEmail = shareInput.includes('@');
    const selectedUser = searchResults.find((u: User) => 
      u.email === shareInput || u.username === shareInput
    );

    const data = {
      resourceType,
      resourceId,
      permission,
      ...(isEmail || !selectedUser ? 
        { sharedWithEmail: shareInput } : 
        { sharedWithUserId: selectedUser.id }
      )
    };

    createShareMutation.mutate(data);
  };

  const handlePublicToggle = (checked: boolean) => {
    setIsPublicEnabled(checked);
    if (checked && !publicShare) {
      createPublicShareMutation.mutate();
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Đã sao chép",
        description: "Đường dẫn đã được sao chép vào clipboard",
      });
    });
  };

  const getShareUrl = (share: Share) => {
    if (share.shareToken) {
      return `${window.location.origin}/shared/${share.shareToken}`;
    }
    return '';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Chia sẻ "{resourceName}"
          </DialogTitle>
          <DialogDescription>
            Quản lý quyền truy cập và chia sẻ tài nguyên với người khác
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Public sharing section */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="public-sharing"
                checked={isPublicEnabled}
                onCheckedChange={handlePublicToggle}
              />
              <Label htmlFor="public-sharing" className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Chia sẻ công khai
              </Label>
            </div>
            
            {publicShare && (
              <div className="p-3 bg-muted rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Đường dẫn công khai:
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(getShareUrl(publicShare))}
                  >
                    <Copy className="h-4 w-4 mr-1" />
                    Sao chép
                  </Button>
                </div>
                <div className="mt-2 p-2 bg-background rounded border text-sm font-mono">
                  {getShareUrl(publicShare)}
                </div>
              </div>
            )}
          </div>

          {/* Add share section */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Chia sẻ với người dùng
            </Label>
            
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  placeholder="Email hoặc tên người dùng..."
                  value={shareInput}
                  onChange={(e) => {
                    setShareInput(e.target.value);
                    setSearchQuery(e.target.value);
                  }}
                />
                {searchResults.length > 0 && searchQuery && (
                  <div className="mt-1 border rounded-md bg-background shadow-lg max-h-32 overflow-y-auto">
                    {searchResults.map((user: User) => (
                      <div
                        key={user.id}
                        className="p-2 hover:bg-muted cursor-pointer text-sm"
                        onClick={() => {
                          setShareInput(user.email);
                          setSearchQuery("");
                        }}
                      >
                        <div className="font-medium">{user.fullName}</div>
                        <div className="text-muted-foreground text-xs">{user.email}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <Select value={permission} onValueChange={setPermission}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="viewer">Xem</SelectItem>
                  <SelectItem value="editor">Chỉnh sửa</SelectItem>
                </SelectContent>
              </Select>
              
              <Button 
                onClick={handleCreateShare}
                disabled={!shareInput.trim() || createShareMutation.isPending}
              >
                Chia sẻ
              </Button>
            </div>
          </div>

          {/* Existing shares */}
          <div className="space-y-3">
            <Label>Đã chia sẻ với</Label>
            {shares.length === 0 ? (
              <p className="text-sm text-muted-foreground">Chưa chia sẻ với ai</p>
            ) : (
              <div className="space-y-2">
                {shares.map((share: Share) => (
                  <div key={share.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div>
                        <div className="font-medium">
                          {share.sharedWithUser?.fullName || share.sharedWithEmail}
                        </div>
                        {share.sharedWithUser && (
                          <div className="text-sm text-muted-foreground">
                            {share.sharedWithUser.email}
                          </div>
                        )}
                      </div>
                      <Badge variant="secondary">
                        {share.permission === 'editor' ? 'Chỉnh sửa' : 'Xem'}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {share.shareToken && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(getShareUrl(share))}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteShareMutation.mutate(share.id)}
                        disabled={deleteShareMutation.isPending}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}