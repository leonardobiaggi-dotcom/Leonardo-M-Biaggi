
import React, { useRef, useState, useEffect } from 'react';
import { DesignProject, CanvasElement } from '../types';

interface CanvasProps {
  project: DesignProject;
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  onUpdateElement: (id: string, updates: Partial<CanvasElement>) => void;
}

const Canvas: React.FC<CanvasProps> = ({ project, selectedElementId, onSelectElement, onUpdateElement }) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<{ id: string, startX: number, startY: number } | null>(null);
  const [resizing, setResizing] = useState<{ id: string, handle: string, startX: number, startY: number, startW: number, startH: number, startPosX: number, startPosY: number } | null>(null);

  const handleMouseDown = (e: React.MouseEvent, el: CanvasElement) => {
    e.stopPropagation();
    onSelectElement(el.id);
    setDragging({ id: el.id, startX: e.clientX - el.x, startY: e.clientY - el.y });
  };

  const handleResizeDown = (e: React.MouseEvent, el: CanvasElement, handle: string) => {
    e.stopPropagation();
    setResizing({
      id: el.id,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      startW: el.width,
      startH: el.height,
      startPosX: el.x,
      startPosY: el.y
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (dragging) {
      const newX = e.clientX - dragging.startX;
      const newY = e.clientY - dragging.startY;
      onUpdateElement(dragging.id, { x: newX, y: newY });
    } else if (resizing) {
      const dx = e.clientX - resizing.startX;
      const dy = e.clientY - resizing.startY;
      let { startW, startH, startPosX, startPosY, handle } = resizing;
      
      let newW = startW;
      let newH = startH;
      let newX = startPosX;
      let newY = startPosY;

      if (handle.includes('e')) newW = Math.max(10, startW + dx);
      if (handle.includes('s')) newH = Math.max(10, startH + dy);
      if (handle.includes('w')) {
        const delta = Math.min(dx, startW - 10);
        newW = startW - delta;
        newX = startPosX + delta;
      }
      if (handle.includes('n')) {
        const delta = Math.min(dy, startH - 10);
        newH = startH - delta;
        newY = startPosY + delta;
      }

      onUpdateElement(resizing.id, { width: newW, height: newH, x: newX, y: newY });
    }
  };

  const handleMouseUp = () => {
    setDragging(null);
    setResizing(null);
  };

  // Add window listeners for smooth dragging/resizing outside the element
  useEffect(() => {
    if (dragging || resizing) {
      const up = () => handleMouseUp();
      window.addEventListener('mouseup', up);
      return () => window.removeEventListener('mouseup', up);
    }
  }, [dragging, resizing]);

  return (
    <div 
      ref={canvasRef}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseDown={() => onSelectElement(null)}
      className="relative shadow-[0_0_100px_rgba(0,0,0,0.1)] transition-all duration-300 bg-white"
      style={{
        width: project.width,
        height: project.height,
        backgroundColor: project.backgroundColor,
      }}
    >
      {project.elements.map((el) => (
        <div
          key={el.id}
          onMouseDown={(e) => handleMouseDown(e, el)}
          className={`absolute cursor-move select-none group ${selectedElementId === el.id ? 'ring-2 ring-indigo-500 z-10' : ''}`}
          style={{
            left: el.x,
            top: el.y,
            width: el.width,
            height: el.height,
            transform: `rotate(${el.rotation}deg)`,
          }}
        >
          {el.type === 'text' && (
            <div 
              contentEditable 
              suppressContentEditableWarning
              onBlur={(e) => onUpdateElement(el.id, { content: e.currentTarget.innerText })}
              className="w-full h-full outline-none p-2 whitespace-pre-wrap overflow-visible"
              style={{
                fontSize: `${el.style.fontSize}px`,
                color: el.style.color,
                fontWeight: el.style.fontWeight,
                textAlign: el.style.textAlign,
                fontFamily: el.style.fontFamily,
                lineHeight: '1.2'
              }}
            >
              {el.content}
            </div>
          )}
          {el.type === 'image' && (
            <img 
              src={el.content} 
              alt="canvas-el" 
              className="w-full h-full object-cover pointer-events-none"
            />
          )}
          {el.type === 'shape' && (
            <div 
              className="w-full h-full shadow-inner"
              style={{
                backgroundColor: el.style.backgroundColor,
                borderRadius: `${el.style.borderRadius}px`,
              }}
            />
          )}

          {/* Draggable Resizing handles (Dimensions) */}
          {selectedElementId === el.id && (
            <>
              {/* Corner Handles */}
              <div 
                onMouseDown={(e) => handleResizeDown(e, el, 'nw')}
                className="absolute -top-2 -left-2 w-5 h-5 bg-white border-2 border-indigo-500 rounded-full cursor-nw-resize shadow-lg z-20 hover:scale-125 transition-transform" 
              />
              <div 
                onMouseDown={(e) => handleResizeDown(e, el, 'ne')}
                className="absolute -top-2 -right-2 w-5 h-5 bg-white border-2 border-indigo-500 rounded-full cursor-ne-resize shadow-lg z-20 hover:scale-125 transition-transform" 
              />
              <div 
                onMouseDown={(e) => handleResizeDown(e, el, 'sw')}
                className="absolute -bottom-2 -left-2 w-5 h-5 bg-white border-2 border-indigo-500 rounded-full cursor-sw-resize shadow-lg z-20 hover:scale-125 transition-transform" 
              />
              <div 
                onMouseDown={(e) => handleResizeDown(e, el, 'se')}
                className="absolute -bottom-2 -right-2 w-5 h-5 bg-white border-2 border-indigo-500 rounded-full cursor-se-resize shadow-lg z-20 hover:scale-125 transition-transform" 
              />
              
              {/* Visible Dimension Tooltip */}
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-black px-2 py-1 rounded shadow-xl pointer-events-none whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-widest">
                {Math.round(el.width)} x {Math.round(el.height)}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
};

export default Canvas;
