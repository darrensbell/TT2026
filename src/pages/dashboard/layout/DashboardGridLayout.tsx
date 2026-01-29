import React, { useState, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
// FIX: Using the correct comprehensive DashboardData type from analytics-models via global index
import {
  DashboardData,
  WidgetConfig,
  MissingShowDefinition,
} from '../../../types';
import { WIDGET_REGISTRY } from './WidgetRegistry';
import { DEFAULT_LAYOUT } from './defaultLayout';
import {
  getDashboardLayout,
  saveDashboardLayout,
} from '../../../services/preferences/layoutService';
import DraggableWidget from './DraggableWidget';
import WidgetErrorBoundary from '../../../components/Layout/WidgetErrorBoundary';

interface Props {
  data: DashboardData | null;
  showSkeletons: boolean;
  isEditingLayout: boolean;
  onExitEditMode: () => void;
  ghostShows?: MissingShowDefinition[];
  onFixGhosts?: () => void;
}

const DashboardGridLayout: React.FC<Props> = ({
  data,
  showSkeletons,
  isEditingLayout,
  onExitEditMode,
  ghostShows,
  onFixGhosts,
}) => {
  const [layout, setLayout] = useState<WidgetConfig[]>(DEFAULT_LAYOUT);
  const sensors = useSensors(useSensor(PointerSensor));

  useEffect(() => {
    getDashboardLayout().then((saved) => {
      if (saved)
        setLayout([
          ...saved,
          ...DEFAULT_LAYOUT.filter((w) => !saved.find((s) => s.id === w.id)),
        ]);
    });
  }, []);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      setLayout((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over?.id);
        const newLayout = arrayMove(items, oldIndex, newIndex);
        saveDashboardLayout(newLayout); // Direct save on move
        return newLayout;
      });
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={layout.map((w) => w.id)}
        strategy={rectSortingStrategy}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pb-20">
          {layout.map((widget) => {
            const def = WIDGET_REGISTRY[widget.id];
            if (!def || (!widget.visible && !isEditingLayout)) return null;
            if (
              widget.id === 'ghost_alert' &&
              (!ghostShows || ghostShows.length === 0) &&
              !isEditingLayout
            )
              return null;

            return (
              <DraggableWidget
                key={widget.id}
                config={widget}
                isEditing={isEditingLayout}
                onToggleVisibility={() => {
                  const updated = layout.map((w) =>
                    w.id === widget.id ? { ...w, visible: !w.visible } : w
                  );
                  setLayout(updated);
                  saveDashboardLayout(updated);
                }}
              >
                <WidgetErrorBoundary widgetName={def.name}>
                  {showSkeletons ? (
                    <div className="h-48 bg-white/5 rounded-2xl animate-pulse" />
                  ) : (
                    <def.component
                      data={data}
                      meta={{ ghostShows, onFixGhosts }}
                    />
                  )}
                </WidgetErrorBoundary>
              </DraggableWidget>
            );
          })}
        </div>
      </SortableContext>
    </DndContext>
  );
};

export default DashboardGridLayout;
