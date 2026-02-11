import { ReactNode, useRef, useState } from 'react';
import { useSwipe } from '../lib/touchGestures';
import { Trash2, Archive, Star } from 'lucide-react';

interface SwipeAction {
  icon: ReactNode;
  label: string;
  color: string;
  onAction: () => void;
}

interface SwipeableListItemProps {
  children: ReactNode;
  onDelete?: () => void;
  onArchive?: () => void;
  onFavorite?: () => void;
  leftActions?: SwipeAction[];
  rightActions?: SwipeAction[];
  className?: string;
}

export default function SwipeableListItem({
  children,
  onDelete,
  onArchive,
  onFavorite,
  leftActions,
  rightActions,
  className = ''
}: SwipeableListItemProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const [isDragging] = useState(false);

  const defaultRightActions: SwipeAction[] = [
    ...(onDelete ? [{
      icon: <Trash2 size={20} />,
      label: 'Delete',
      color: 'bg-red-500',
      onAction: onDelete
    }] : []),
    ...(onArchive ? [{
      icon: <Archive size={20} />,
      label: 'Archive',
      color: 'bg-blue-500',
      onAction: onArchive
    }] : [])
  ];

  const defaultLeftActions: SwipeAction[] = [
    ...(onFavorite ? [{
      icon: <Star size={20} />,
      label: 'Favorite',
      color: 'bg-yellow-500',
      onAction: onFavorite
    }] : [])
  ];

  const finalLeftActions = leftActions || defaultLeftActions;
  const finalRightActions = rightActions || defaultRightActions;

  useSwipe(containerRef, {
    onSwipeLeft: () => {
      if (finalRightActions.length > 0) {
        setOffset(-80);
        setTimeout(() => setOffset(0), 2000);
      }
    },
    onSwipeRight: () => {
      if (finalLeftActions.length > 0) {
        setOffset(80);
        setTimeout(() => setOffset(0), 2000);
      }
    },
    threshold: 30
  });

  const handleActionClick = (action: SwipeAction) => {
    action.onAction();
    setOffset(0);
  };

  return (
    <div className="relative overflow-hidden">
      {finalLeftActions.length > 0 && (
        <div className="absolute left-0 top-0 bottom-0 flex items-center">
          {finalLeftActions.map((action, index) => (
            <button
              key={index}
              onClick={() => handleActionClick(action)}
              className={`${action.color} text-white h-full px-6 flex items-center justify-center gap-2 transition-opacity ${
                offset > 0 ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ width: '80px' }}
            >
              {action.icon}
              <span className="text-xs font-medium">{action.label}</span>
            </button>
          ))}
        </div>
      )}

      <div
        ref={containerRef}
        className={`relative bg-white transition-transform duration-200 ${
          isDragging ? '' : 'ease-out'
        } ${className}`}
        style={{ transform: `translateX(${offset}px)` }}
      >
        {children}
      </div>

      {finalRightActions.length > 0 && (
        <div className="absolute right-0 top-0 bottom-0 flex items-center">
          {finalRightActions.map((action, index) => (
            <button
              key={index}
              onClick={() => handleActionClick(action)}
              className={`${action.color} text-white h-full px-6 flex items-center justify-center gap-2 transition-opacity ${
                offset < 0 ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ width: '80px' }}
            >
              {action.icon}
              <span className="text-xs font-medium">{action.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
