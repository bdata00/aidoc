import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Save, X, Plus, Minus, ChevronLeft, ChevronRight } from 'lucide-react';

interface Slide {
  title: string;
  content: string;
}

interface PowerPointEditorProps {
  initialSlides?: Slide[];
  onSave: (slides: Slide[]) => void;
  onCancel: () => void;
}

export function PowerPointEditor({ initialSlides = [{ title: 'Slide 1', content: '' }], onSave, onCancel }: PowerPointEditorProps) {
  const [slides, setSlides] = useState<Slide[]>(initialSlides);
  const [currentSlide, setCurrentSlide] = useState(0);

  const addSlide = () => {
    const newSlide = { title: `Slide ${slides.length + 1}`, content: '' };
    setSlides([...slides, newSlide]);
  };

  const removeSlide = () => {
    if (slides.length > 1) {
      const newSlides = slides.filter((_, index) => index !== currentSlide);
      setSlides(newSlides);
      if (currentSlide >= newSlides.length) {
        setCurrentSlide(newSlides.length - 1);
      }
    }
  };

  const updateSlide = (field: keyof Slide, value: string) => {
    const newSlides = [...slides];
    newSlides[currentSlide] = { ...newSlides[currentSlide], [field]: value };
    setSlides(newSlides);
  };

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

  const handleSave = () => {
    onSave(slides);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Chỉnh sửa bài thuyết trình PowerPoint</span>
          <div className="flex gap-2">
            <Button onClick={addSlide} size="sm" variant="outline">
              <Plus className="w-4 h-4 mr-1" />
              Thêm slide
            </Button>
            <Button onClick={removeSlide} size="sm" variant="outline" disabled={slides.length <= 1}>
              <Minus className="w-4 h-4 mr-1" />
              Xóa slide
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
        <div className="space-y-4">
          {/* Slide Navigation */}
          <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 p-3 rounded">
            <Button onClick={prevSlide} disabled={currentSlide === 0} variant="outline" size="sm">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm font-medium">
              Slide {currentSlide + 1} / {slides.length}
            </span>
            <Button onClick={nextSlide} disabled={currentSlide === slides.length - 1} variant="outline" size="sm">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          {/* Slide Editor */}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Tiêu đề slide:</label>
              <Input
                value={slides[currentSlide]?.title || ''}
                onChange={(e) => updateSlide('title', e.target.value)}
                placeholder="Nhập tiêu đề slide..."
              />
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Nội dung slide:</label>
              <Textarea
                value={slides[currentSlide]?.content || ''}
                onChange={(e) => updateSlide('content', e.target.value)}
                className="min-h-[300px]"
                placeholder="Nhập nội dung slide..."
              />
            </div>
          </div>

          {/* Slide Preview */}
          <div className="border rounded p-4 bg-white dark:bg-gray-900 min-h-[200px]">
            <h3 className="text-lg font-bold mb-4">{slides[currentSlide]?.title}</h3>
            <div className="whitespace-pre-wrap text-sm">
              {slides[currentSlide]?.content}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}