"use client";
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/db';
import { id } from '@instantdb/react';

interface TextBox {
  id: number;
  text: string;
  x: number;
  y: number;
  size: number;
  textColor: string;
  borderColor: string;
  borderWidth: number;
  rotation: number;
}

const DEFAULT_TEXT_SIZE = 150;

export default function EditorPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = db.useAuth();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Redirect to sign-in if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/signin');
    }
  }, [authLoading, user, router]);
  
  const [currentImage, setCurrentImage] = useState<HTMLImageElement | null>(null);
  const [textBoxes, setTextBoxes] = useState<TextBox[]>([]);
  const [nextTextBoxId, setNextTextBoxId] = useState(0);
  const [selectedTextBox, setSelectedTextBox] = useState<TextBox | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [dragStartPos, setDragStartPos] = useState({ x: 0, y: 0 });
  const [resizeStartSize, setResizeStartSize] = useState(0);
  const [resizeStartPos, setResizeStartPos] = useState({ x: 0, y: 0 });
  const [rotateStartAngle, setRotateStartAngle] = useState(0);
  const [isEditingText, setIsEditingText] = useState(false);
  const [editingTextValue, setEditingTextValue] = useState('');
  
  const [textContent, setTextContent] = useState('');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [borderColor, setBorderColor] = useState('#000000');
  
  const [templates] = useState([
    '/Assets/grid before crash (2).jpg',
    '/Assets/subscribe for a claw clip ).png'
  ]);
  const [activeTemplate, setActiveTemplate] = useState<string | null>(null);
  
  const [isPosting, setIsPosting] = useState(false);
  const [postMessage, setPostMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const loadImage = (fileOrUrl: File | string) => {
    const img = new Image();
    
    img.onload = () => {
      setCurrentImage(img);
      const canvas = canvasRef.current;
      if (canvas) {
        // Use much more aggressive sizing - fill 95% of available space
        const sidebarWidth = 288; // w-72
        const bottomBarHeight = 150;
        const headerHeight = 64;
        
        // Calculate maximum available space (leave minimal margins)
        const maxWidth = window.innerWidth - sidebarWidth - 40;
        const maxHeight = window.innerHeight - headerHeight - bottomBarHeight - 40;
        
        // Calculate scaled dimensions while maintaining aspect ratio
        const imageAspect = img.width / img.height;
        const containerAspect = maxWidth / maxHeight;
        
        let canvasWidth: number;
        let canvasHeight: number;
        
        if (imageAspect > containerAspect) {
          // Image is wider - fit to width
          canvasWidth = Math.floor(maxWidth * 0.95);
          canvasHeight = Math.floor(canvasWidth / imageAspect);
        } else {
          // Image is taller - fit to height
          canvasHeight = Math.floor(maxHeight * 0.95);
          canvasWidth = Math.floor(canvasHeight * imageAspect);
        }
        
        // Set canvas to fill screen while maintaining aspect ratio
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
      }
    };
    
    img.onerror = () => {
      alert('Error loading image. Please try another file.');
    };
    
    if (fileOrUrl instanceof File) {
      const reader = new FileReader();
      reader.onload = (e) => {
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(fileOrUrl);
    } else {
      img.crossOrigin = 'anonymous';
      img.src = fileOrUrl;
    }
  };

  const updateMeme = (showSelection = true) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !currentImage) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(currentImage, 0, 0, canvas.width, canvas.height);
    
    textBoxes.forEach(textBox => {
      ctx.font = `bold ${textBox.size}px Impact, Arial Black, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      
      ctx.fillStyle = textBox.textColor;
      ctx.strokeStyle = textBox.borderColor;
      ctx.lineWidth = textBox.borderWidth;
      
      const x = (canvas.width * textBox.x) / 100;
      const y = (canvas.height * textBox.y) / 100;
      
      ctx.strokeText(textBox.text, x, y);
      ctx.fillText(textBox.text, x, y);
      
      if (showSelection && selectedTextBox && selectedTextBox.id === textBox.id) {
        drawBoundingBox(ctx, textBox, x, y, canvas);
      }
    });
  };

  const drawBoundingBox = (ctx: CanvasRenderingContext2D, textBox: TextBox, x: number, y: number, canvas: HTMLCanvasElement) => {
    ctx.font = `bold ${textBox.size}px Impact, Arial Black, sans-serif`;
    const metrics = ctx.measureText(textBox.text);
    const textWidth = metrics.width;
    const textHeight = textBox.size;
    
    const padding = 10;
    const boxX = x - textWidth / 2 - padding;
    const boxY = y - padding;
    const boxWidth = textWidth + padding * 2;
    const boxHeight = textHeight + padding * 2;
    
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
    
    const handleRadius = 18;
    const corners = [
      { x: boxX, y: boxY },
      { x: boxX + boxWidth, y: boxY },
      { x: boxX, y: boxY + boxHeight },
      { x: boxX + boxWidth, y: boxY + boxHeight }
    ];
    
    corners.forEach(corner => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(corner.x, corner.y, handleRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.stroke();
    });
  };

  useEffect(() => {
    updateMeme();
  }, [currentImage, textBoxes, selectedTextBox]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setActiveTemplate(null);
      loadImage(file);
    }
  };

  const handleTemplateClick = (templatePath: string) => {
    setActiveTemplate(templatePath);
    loadImage(templatePath);
  };

  const handleAddText = () => {
    if (!textContent.trim() || !currentImage) return;
    
    const newTextBox: TextBox = {
      id: nextTextBoxId,
      text: textContent,
      x: 50,
      y: 50,
      size: DEFAULT_TEXT_SIZE,
      textColor,
      borderColor,
      borderWidth: Math.max(3, Math.floor(DEFAULT_TEXT_SIZE / 30)),
      rotation: 0
    };
    
    setTextBoxes([...textBoxes, newTextBox]);
    setNextTextBoxId(nextTextBoxId + 1);
    setTextContent('');
  };

  const handleDeleteTextBox = (id: number) => {
    setTextBoxes(textBoxes.filter(tb => tb.id !== id));
    if (selectedTextBox?.id === id) {
      setSelectedTextBox(null);
    }
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas || !currentImage) return;
    
    // Temporarily render without selection UI
    updateMeme(false);
    
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = 'meme.png';
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
      
      // Re-render with selection UI
      updateMeme(true);
    }, 'image/png');
  };

  const handlePostMeme = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !currentImage || !user) {
      setPostMessage({ type: 'error', text: 'Please sign in to post memes' });
      return;
    }
    
    setIsPosting(true);
    setPostMessage(null);
    
    try {
      // Temporarily render without selection UI
      updateMeme(false);
      
      // Convert canvas to blob
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => {
          if (b) resolve(b);
          else reject(new Error('Failed to create blob'));
        }, 'image/png');
      });
      
      // Re-render with selection UI
      updateMeme(true);
      
      // Generate unique meme ID
      const memeId = id();
      const imagePath = `memes/${memeId}.png`;
      
      // Convert Blob to File for upload
      const file = new File([blob], `${memeId}.png`, { type: 'image/png' });
      
      // Upload to InstantDB storage
      await db.storage.upload(imagePath, file);
      
      // Get the uploaded file URL
      const uploadedFile = await db.storage.getDownloadUrl(imagePath);
      
      // Create meme entity
      await db.transact([
        db.tx.memes[memeId].create({
          imageUrl: uploadedFile,
          imagePath: imagePath,
          createdAt: Date.now(),
          upvoteCount: 0,
          authorId: user.id,
        })
      ]);
      
      setPostMessage({ type: 'success', text: 'Meme posted successfully!' });
      
      // Redirect to feed after 1 second
      setTimeout(() => {
        router.push('/feed');
      }, 1000);
      
    } catch (error: any) {
      console.error('Error posting meme:', error);
      setPostMessage({ type: 'error', text: error.message || 'Failed to post meme' });
    } finally {
      setIsPosting(false);
    }
  };

  // Helper to get mouse position relative to canvas
  const getCanvasMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100
    };
  };

  // Helper to check if click is on a resize handle
  const isClickOnResizeHandle = (mouseX: number, mouseY: number, textBox: TextBox): boolean => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return false;

    ctx.font = `bold ${textBox.size}px Impact, Arial Black, sans-serif`;
    const metrics = ctx.measureText(textBox.text);
    const textWidth = metrics.width;
    const textHeight = textBox.size;

    const padding = 10;
    const x = (canvas.width * textBox.x) / 100;
    const y = (canvas.height * textBox.y) / 100;
    const boxX = x - textWidth / 2 - padding;
    const boxY = y - padding;
    const boxWidth = textWidth + padding * 2;
    const boxHeight = textHeight + padding * 2;

    const handleRadius = 18;
    const corners = [
      { x: boxX, y: boxY },
      { x: boxX + boxWidth, y: boxY },
      { x: boxX, y: boxY + boxHeight },
      { x: boxX + boxWidth, y: boxY + boxHeight }
    ];

    const canvasMouseX = (canvas.width * mouseX) / 100;
    const canvasMouseY = (canvas.height * mouseY) / 100;

    return corners.some(corner => {
      const distance = Math.sqrt(
        Math.pow(canvasMouseX - corner.x, 2) + 
        Math.pow(canvasMouseY - corner.y, 2)
      );
      return distance <= handleRadius;
    });
  };

  // Helper to check if click is on text
  const isClickOnText = (mouseX: number, mouseY: number, textBox: TextBox): boolean => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return false;

    ctx.font = `bold ${textBox.size}px Impact, Arial Black, sans-serif`;
    const metrics = ctx.measureText(textBox.text);
    const textWidth = metrics.width;
    const textHeight = textBox.size;

    const padding = 10;
    const x = (canvas.width * textBox.x) / 100;
    const y = (canvas.height * textBox.y) / 100;
    const boxX = x - textWidth / 2 - padding;
    const boxY = y - padding;
    const boxWidth = textWidth + padding * 2;
    const boxHeight = textHeight + padding * 2;

    const canvasMouseX = (canvas.width * mouseX) / 100;
    const canvasMouseY = (canvas.height * mouseY) / 100;

    return (
      canvasMouseX >= boxX &&
      canvasMouseX <= boxX + boxWidth &&
      canvasMouseY >= boxY &&
      canvasMouseY <= boxY + boxHeight
    );
  };

  // Mouse down handler
  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!currentImage) return;
    
    const mousePos = getCanvasMousePos(e);
    
    // Check if clicking on selected text box's resize handle
    if (selectedTextBox && isClickOnResizeHandle(mousePos.x, mousePos.y, selectedTextBox)) {
      setIsResizing(true);
      setResizeStartSize(selectedTextBox.size);
      setResizeStartPos(mousePos);
      return;
    }

    // Check if clicking on any text box
    for (let i = textBoxes.length - 1; i >= 0; i--) {
      const textBox = textBoxes[i];
      if (isClickOnText(mousePos.x, mousePos.y, textBox)) {
        setSelectedTextBox(textBox);
        setIsDragging(true);
        setDragStartPos({
          x: mousePos.x - textBox.x,
          y: mousePos.y - textBox.y
        });
        return;
      }
    }

    // Clicked on empty space - deselect
    setSelectedTextBox(null);
    setIsEditingText(false);
  };

  // Mouse move handler
  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!selectedTextBox || !currentImage) return;

    const mousePos = getCanvasMousePos(e);

    if (isDragging) {
      const newX = mousePos.x - dragStartPos.x;
      const newY = mousePos.y - dragStartPos.y;

      setTextBoxes(textBoxes.map(tb =>
        tb.id === selectedTextBox.id
          ? { ...tb, x: newX, y: newY }
          : tb
      ));
      setSelectedTextBox({ ...selectedTextBox, x: newX, y: newY });
    } else if (isResizing) {
      const deltaY = mousePos.y - resizeStartPos.y;
      const sizeDelta = deltaY * 2; // Adjust sensitivity
      const newSize = Math.max(20, Math.min(400, resizeStartSize + sizeDelta));

      setTextBoxes(textBoxes.map(tb =>
        tb.id === selectedTextBox.id
          ? { 
              ...tb, 
              size: newSize,
              borderWidth: Math.max(3, Math.floor(newSize / 30))
            }
          : tb
      ));
      setSelectedTextBox({ 
        ...selectedTextBox, 
        size: newSize,
        borderWidth: Math.max(3, Math.floor(newSize / 30))
      });
    }
  };

  // Mouse up handler
  const handleCanvasMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
    setIsRotating(false);
  };

  // Double click to edit text
  const handleCanvasDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!currentImage) return;
    
    const mousePos = getCanvasMousePos(e);
    
    // Check if double-clicking on any text box
    for (let i = textBoxes.length - 1; i >= 0; i--) {
      const textBox = textBoxes[i];
      if (isClickOnText(mousePos.x, mousePos.y, textBox)) {
        setSelectedTextBox(textBox);
        setIsEditingText(true);
        setEditingTextValue(textBox.text);
        return;
      }
    }
  };

  // Handle text edit submission
  const handleTextEditSubmit = () => {
    if (selectedTextBox && editingTextValue.trim()) {
      setTextBoxes(textBoxes.map(tb =>
        tb.id === selectedTextBox.id
          ? { ...tb, text: editingTextValue }
          : tb
      ));
      setSelectedTextBox({ ...selectedTextBox, text: editingTextValue });
    }
    setIsEditingText(false);
    setEditingTextValue('');
  };

  // Show loading while checking authentication
  if (authLoading || (!user && !authLoading)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-dark">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-bg-dark pt-16">
      {/* Left Sidebar - Templates */}
      <aside className="w-72 bg-bg-panel border-r border-border-color overflow-y-auto">
        <div className="p-4 border-b border-border-color">
          <h2 className="text-sm font-bold uppercase tracking-wide text-text-primary">Templates</h2>
        </div>
        <div className="p-4 space-y-3">
          {templates.map((template, index) => (
            <div
              key={index}
              onClick={() => handleTemplateClick(template)}
              className={`relative w-full aspect-square rounded-lg overflow-hidden cursor-pointer border-2 transition-all hover:border-primary hover:shadow-lg ${
                activeTemplate === template ? 'border-primary shadow-lg' : 'border-border-light'
              }`}
            >
              <img
                src={template}
                alt={`Template ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
          
          {/* Upload Card */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="relative w-full aspect-square rounded-lg border-2 border-dashed border-border-light hover:border-primary bg-bg-dark flex items-center justify-center cursor-pointer transition-all hover:bg-bg-darker"
          >
            <div className="text-5xl text-text-secondary hover:text-primary transition-colors">+</div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </aside>

      {/* Main Canvas Area */}
      <main className="flex-1 flex items-center justify-center overflow-hidden pb-32">
        <div className="p-4 flex items-center justify-center">
          {currentImage ? (
            <canvas
              ref={canvasRef}
              className="rounded-lg shadow-2xl bg-white cursor-move"
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
              onMouseLeave={handleCanvasMouseUp}
              onDoubleClick={handleCanvasDoubleClick}
            />
          ) : (
            <div className="text-center p-16 text-text-muted">
              <div className="text-6xl mb-4">📸</div>
              <p className="text-lg">Select a template or upload an image to get started</p>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Utility Bar */}
      <div className="fixed bottom-5 left-1/2 transform -translate-x-1/2 bg-bg-panel rounded-2xl px-6 py-4 shadow-2xl border border-border-color z-40 max-w-4xl w-auto">
        <div className="flex items-center gap-6 flex-wrap">
          {/* Text Input */}
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold uppercase tracking-wide text-text-secondary">Text</label>
            <input
              type="text"
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              placeholder="Enter text..."
              className="px-3 py-2 bg-bg-dark border border-border-color rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 w-48"
            />
          </div>

          {/* Color Controls */}
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold uppercase tracking-wide text-text-secondary">Text</label>
            <input
              type="color"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
              className="w-10 h-10 rounded-lg cursor-pointer border border-border-color"
            />
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold uppercase tracking-wide text-text-secondary">Border</label>
            <input
              type="color"
              value={borderColor}
              onChange={(e) => setBorderColor(e.target.value)}
              className="w-10 h-10 rounded-lg cursor-pointer border border-border-color"
            />
          </div>

          {/* Action Buttons */}
          <button
            onClick={handleAddText}
            disabled={!currentImage || !textContent.trim()}
            className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-primary to-accent rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Add Text
          </button>

          <button
            onClick={handleDownload}
            disabled={!currentImage}
            className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-primary to-accent rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Download
          </button>

          <button
            onClick={handlePostMeme}
            disabled={!currentImage || isPosting || !user}
            className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-primary to-accent rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isPosting ? 'Posting...' : 'Post Meme'}
          </button>

          {/* Text Boxes List */}
          {textBoxes.length > 0 && (
            <div className="flex items-start gap-3 pl-6 border-l border-border-color max-w-xs">
              <label className="text-xs font-semibold uppercase tracking-wide text-text-secondary pt-2">Texts</label>
              <div className="space-y-2 max-h-24 overflow-y-auto">
                {textBoxes.map((textBox) => (
                  <div 
                    key={textBox.id} 
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm cursor-pointer transition-colors ${
                      selectedTextBox?.id === textBox.id 
                        ? 'bg-primary text-white' 
                        : 'bg-bg-dark text-text-primary hover:bg-bg-darker'
                    }`}
                    onClick={() => setSelectedTextBox(textBox)}
                  >
                    <span className="truncate max-w-[120px]">{textBox.text}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteTextBox(textBox.id);
                      }}
                      className={`transition-colors ${
                        selectedTextBox?.id === textBox.id 
                          ? 'text-white hover:text-red-200' 
                          : 'text-text-secondary hover:text-red-400'
                      }`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Post Message */}
        {postMessage && (
          <div className={`mt-3 text-sm text-center ${postMessage.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>
            {postMessage.text}
          </div>
        )}
      </div>

      {/* Text Edit Modal */}
      {isEditingText && selectedTextBox && (
        <div 
          className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center"
          onClick={() => setIsEditingText(false)}
        >
          <div 
            className="bg-bg-panel rounded-2xl p-6 shadow-2xl border border-border-color max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-text-primary mb-4">Edit Text</h3>
            <input
              type="text"
              value={editingTextValue}
              onChange={(e) => setEditingTextValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleTextEditSubmit();
                } else if (e.key === 'Escape') {
                  setIsEditingText(false);
                  setEditingTextValue('');
                }
              }}
              placeholder="Enter text..."
              autoFocus
              className="w-full px-4 py-3 bg-bg-dark border border-border-color rounded-lg text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 mb-4"
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setIsEditingText(false);
                  setEditingTextValue('');
                }}
                className="px-4 py-2 text-sm font-semibold text-text-secondary hover:text-text-primary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleTextEditSubmit}
                disabled={!editingTextValue.trim()}
                className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-primary to-accent rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
