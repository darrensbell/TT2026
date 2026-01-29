import React, { useRef, useState, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, EyeOff } from 'lucide-react';
import { WidgetConfig } from '../../../types';
import { WIDGET_REGISTRY } from './WidgetRegistry';

interface Props {
  config: WidgetConfig;
  isEditing: boolean;
  onToggleVisibility: (id: string) => void;
  children: React.ReactNode;
}

const DraggableWidget: React.FC<Props> = ({
  config,
  isEditing,
  onToggleVisibility,
  children,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: config.id, disabled: !isEditing });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.5 : 1,
  };

  const definition = WIDGET_REGISTRY[config.id];

  let colSpanClass = 'lg:col-span-1';
  switch (definition?.colSpan) {
    case 'full':
      colSpanClass = 'lg:col-span-4';
      break;
    case '4':
      colSpanClass = 'lg:col-span-4';
      break;
    case '3':
      colSpanClass = 'lg:col-span-3';
      break;
    case '2':
      colSpanClass = 'lg:col-span-2';
      break;
    default:
      colSpanClass = 'lg:col-span-1';
      break;
  }

  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '200px' }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, []);

  if (!config.visible && !isEditing) return null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${colSpanClass} relative group/widget flex flex-col h-full`}
    >
      {isEditing && (
        <div className="absolute top-2 right-2 z-[60] flex items-center gap-1 bg-slate-900/90 backdrop-blur border border-white/20 rounded-lg p-1 shadow-lg opacity-0 group-hover/widget:opacity-100 transition-opacity">
          <button
            {...attributes}
            {...listeners}
            type="button"
            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded cursor-grab active:cursor-grabbing"
            title="Drag to reorder"
          >
            <GripVertical className="w-4 h-4" />
          </button>
          <button
            onClick={() => onToggleVisibility(config.id)}
            type="button"
            className={`p-1.5 rounded transition-colors ${!config.visible ? 'text-red-400 bg-red-500/10' : 'text-slate-400 hover:text-white hover:bg-white/10'}`}
            title={config.visible ? 'Hide Widget' : 'Show Widget'}
          >
            <EyeOff className="w-4 h-4" />
          </button>
        </div>
      )}

      <div
        ref={elementRef}
        className={`h-full ${!config.visible && isEditing ? 'opacity-40 grayscale border-2 border-dashed border-slate-600 rounded-2xl p-4' : ''}`}
      >
        {!config.visible && isEditing && (
          <div className="absolute inset-0 flex items-center justify-center font-bold text-slate-500 pointer-events-none">
            HIDDEN
          </div>
        )}
        {isVisible || isEditing ? (
          children
        ) : (
          <div className="h-full w-full bg-white/5 rounded-xl animate-pulse" />
        )}
      </div>
    </div>
  );
};

export default DraggableWidget;
