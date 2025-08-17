import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, Edit, FileSpreadsheet, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ExcelEditor } from './ExcelEditor';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiRequest } from '@/lib/queryClient';

interface ExcelViewerProps {
  fileUrl: string;
  fileName: string;
  fileId: number;
}

interface SheetData {
  name: string;
  data: string[][];
}

export function ExcelViewer({ fileUrl, fileName, fileId }: ExcelViewerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [sheets, setSheets] = useState<SheetData[]>([]);
  const [currentSheet, setCurrentSheet] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(false);

  useEffect(() => {
    const loadExcelContent = async () => {
      try {
        setIsLoading(true);
        const response = await apiRequest('GET', `/api/media/excel/preview/${fileId}`);
        const data = await response.json();
        console.log('Excel data received:', data);
        
        if (data && data.sheets && Array.isArray(data.sheets)) {
          setSheets(data.sheets);
          if (data.sheets.length > 0) {
            setCurrentSheet(data.sheets[0].name);
          }
        } else {
          setError('Dữ liệu Excel không hợp lệ');
        }
      } catch (err) {
        console.error('Excel loading error:', err);
        setError(err instanceof Error ? err.message : 'Lỗi không xác định');
      } finally {
        setIsLoading(false);
      }
    };

    loadExcelContent();
  }, [fileId]);

  const getCurrentSheetData = () => {
    return sheets.find(sheet => sheet.name === currentSheet);
  };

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
            <FileSpreadsheet className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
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

  const sheetData = getCurrentSheetData();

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
            <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Chỉnh sửa {fileName}</DialogTitle>
              </DialogHeader>
              <ExcelEditor fileId={fileId} fileName={fileName} onSave={() => setShowEditor(false)} />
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

      {sheets.length > 1 && (
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Sheet:</span>
          <Select value={currentSheet} onValueChange={setCurrentSheet}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sheets.map((sheet) => (
                <SelectItem key={sheet.name} value={sheet.name}>
                  {sheet.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {sheetData ? `Sheet: ${sheetData.name}` : 'Nội dung Excel'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {sheetData && sheetData.data.length > 0 ? (
            <div className="overflow-auto max-h-96">
              <Table>
                <TableHeader>
                  <TableRow>
                    {sheetData.data[0]?.map((header, index) => (
                      <TableHead key={index} className="font-semibold bg-muted/50">
                        {header || `Cột ${index + 1}`}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sheetData.data.slice(1).map((row, rowIndex) => (
                    <TableRow key={rowIndex}>
                      {row.map((cell, cellIndex) => (
                        <TableCell key={cellIndex} className="text-sm">
                          {cell || ''}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Không có dữ liệu để hiển thị
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}