import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Save, X, Plus, Minus } from 'lucide-react';

interface ExcelEditorProps {
  initialData?: any[][];
  onSave: (data: any[][]) => void;
  onCancel: () => void;
}

export function ExcelEditor({ initialData = [['']], onSave, onCancel }: ExcelEditorProps) {
  const [data, setData] = useState<any[][]>(initialData);

  const handleCellChange = (rowIndex: number, colIndex: number, value: string) => {
    const newData = [...data];
    if (!newData[rowIndex]) {
      newData[rowIndex] = [];
    }
    newData[rowIndex][colIndex] = value;
    setData(newData);
  };

  const addRow = () => {
    const colCount = Math.max(...data.map(row => row.length), 1);
    const newRow = new Array(colCount).fill('');
    setData([...data, newRow]);
  };

  const addColumn = () => {
    const newData = data.map(row => [...row, '']);
    setData(newData);
  };

  const removeRow = () => {
    if (data.length > 1) {
      setData(data.slice(0, -1));
    }
  };

  const removeColumn = () => {
    if (data[0]?.length > 1) {
      const newData = data.map(row => row.slice(0, -1));
      setData(newData);
    }
  };

  const handleSave = () => {
    onSave(data);
  };

  const maxCols = Math.max(...data.map(row => row.length), 1);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Chỉnh sửa bảng tính Excel</span>
          <div className="flex gap-2">
            <Button onClick={addRow} size="sm" variant="outline">
              <Plus className="w-4 h-4 mr-1" />
              Thêm hàng
            </Button>
            <Button onClick={addColumn} size="sm" variant="outline">
              <Plus className="w-4 h-4 mr-1" />
              Thêm cột
            </Button>
            <Button onClick={removeRow} size="sm" variant="outline">
              <Minus className="w-4 h-4 mr-1" />
              Xóa hàng
            </Button>
            <Button onClick={removeColumn} size="sm" variant="outline">
              <Minus className="w-4 h-4 mr-1" />
              Xóa cột
            </Button>
            <Button onClick={handleSave} size="sm">
              <Save className="w-4 h-4 mr-1" />
              Lưu
            </Button>
            <Button onClick={onCancel} variant="outline" size="sm">
              <X className="w-4 h-4 mr-1" />
              Hủy
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-auto max-h-[400px]">
          <Table>
            <TableHeader>
              <TableRow>
                {Array.from({ length: maxCols }, (_, i) => (
                  <TableHead key={i} className="min-w-[100px]">
                    {String.fromCharCode(65 + i)}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row, rowIndex) => (
                <TableRow key={rowIndex}>
                  {Array.from({ length: maxCols }, (_, colIndex) => (
                    <TableCell key={colIndex}>
                      <Input
                        value={row[colIndex] || ''}
                        onChange={(e) => handleCellChange(rowIndex, colIndex, e.target.value)}
                        className="border-0 p-1 h-8 text-sm"
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}