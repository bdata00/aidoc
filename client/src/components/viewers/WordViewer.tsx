import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, Edit, FileText, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { WordEditor } from './WordEditor';
import { apiRequest } from '@/lib/queryClient';

interface WordViewerProps {
  fileUrl: string;
  fileName: string;
  fileId: number;
}

export function WordViewer({ fileUrl, fileName, fileId }: WordViewerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [htmlContent, setHtmlContent] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(false);

  useEffect(() => {
    const loadWordContent = async () => {
      try {
        setIsLoading(true);
        const response = await apiRequest('GET', `/api/media/word/preview/${fileId}`);
        const data = await response.json();
        setHtmlContent(data.html);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Lỗi không xác định');
      } finally {
        setIsLoading(false);
      }
    };

    loadWordContent();
  }, [fileId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Đang tải nội dung...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button asChild className="mt-4">
              <a href={fileUrl} download={fileName}>
                <Download className="h-4 w-4 mr-2" />
                Tải xuống để xem
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{fileName}</h3>
        <div className="flex gap-2">
          <Dialog open={showEditor} onOpenChange={setShowEditor}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4 mr-2" />
                Chỉnh sửa
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Chỉnh sửa {fileName}</DialogTitle>
              </DialogHeader>
              <WordEditor fileId={fileId} fileName={fileName} onSave={() => setShowEditor(false)} />
            </DialogContent>
          </Dialog>
          <Button asChild variant="outline" size="sm">
            <a href={fileUrl} download={fileName}>
              <Download className="h-4 w-4 mr-2" />
              Tải xuống
            </a>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Nội dung tài liệu</CardTitle>
        </CardHeader>
        <CardContent>
          <div 
            className="prose max-w-none prose-sm"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
            style={{
              fontSize: '14px',
              lineHeight: '1.6',
              fontFamily: 'system-ui, -apple-system, sans-serif'
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}