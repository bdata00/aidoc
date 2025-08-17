import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, Edit, Presentation, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { PowerPointEditor } from './PowerPointEditor';
import { apiRequest } from '@/lib/queryClient';

interface PowerPointViewerProps {
  fileUrl: string;
  fileName: string;
  fileId: number;
}

interface SlideData {
  number: number;
  title: string;
  content: string;
  notes?: string;
}

export function PowerPointViewer({ fileUrl, fileName, fileId }: PowerPointViewerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [slides, setSlides] = useState<SlideData[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(false);

  useEffect(() => {
    const loadPowerPointContent = async () => {
      try {
        setIsLoading(true);
        const response = await apiRequest('GET', `/api/media/powerpoint/preview/${fileId}`);
        const data = await response.json();
        setSlides(data.slides || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Lỗi không xác định');
      } finally {
        setIsLoading(false);
      }
    };

    loadPowerPointContent();
  }, [fileId]);

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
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
            <Presentation className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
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

  const slide = slides[currentSlide];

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
              <PowerPointEditor fileId={fileId} fileName={fileName} onSave={() => setShowEditor(false)} />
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

      {slides.length > 0 && (
        <>
          {/* Slide Navigation */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={prevSlide}
                disabled={currentSlide === 0}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium">
                Slide {currentSlide + 1} / {slides.length}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={nextSlide}
                disabled={currentSlide === slides.length - 1}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Slide Content */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {slide?.title || `Slide ${currentSlide + 1}`}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-white border rounded-lg p-6 min-h-64 shadow-sm">
                {slide?.title && (
                  <h2 className="text-xl font-bold mb-4 text-center text-gray-800">
                    {slide.title}
                  </h2>
                )}
                <div 
                  className="prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: slide?.content || 'Không có nội dung' }}
                />
                {slide?.notes && (
                  <div className="mt-6 pt-4 border-t">
                    <h4 className="text-sm font-semibold text-gray-600 mb-2">Ghi chú:</h4>
                    <p className="text-sm text-gray-600">{slide.notes}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Slide Thumbnails */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tất cả slides</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-2">
                {slides.map((slideItem, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`p-2 border rounded-lg text-left hover:bg-muted/50 transition-colors ${
                      index === currentSlide ? 'border-primary bg-primary/10' : ''
                    }`}
                  >
                    <div className="text-xs font-medium mb-1">Slide {index + 1}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {slideItem.title || 'Không có tiêu đề'}
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}