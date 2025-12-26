export interface DragData {
  type: 'request' | 'collection' | 'payload' | 'header';
  id: string;
  data?: any;
}

export const setDragData = (event: React.DragEvent, dragData: DragData): void => {
  event.dataTransfer.setData('application/json', JSON.stringify(dragData));
  event.dataTransfer.effectAllowed = 'move';
};

export const getDragData = (event: React.DragEvent): DragData | null => {
  try {
    const data = event.dataTransfer.getData('application/json');
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

export const handleDragOver = (event: React.DragEvent): void => {
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
};

export const generateId = (): string => {
  return crypto.randomUUID();
};