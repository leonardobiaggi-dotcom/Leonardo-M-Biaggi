
export type ElementType = 'text' | 'image' | 'shape';
export type AppView = 'dashboard' | 'editor';
export type ThemeMode = 'light' | 'dark' | 'system';

export interface CanvasElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  content: string;
  rotation: number;
  style: {
    fontSize?: number;
    color?: string;
    backgroundColor?: string;
    borderRadius?: number;
    fontWeight?: string;
    fontFamily?: string;
    textAlign?: 'left' | 'center' | 'right';
    opacity?: number;
  };
}

export interface DesignProject {
  id: string;
  name: string;
  width: number;
  height: number;
  elements: CanvasElement[];
  backgroundColor: string;
  category?: string;
  deletedAt?: number;
}

export interface UserData {
  name: string;
  email: string;
  password?: string; // Stored for simple local auth simulation
  avatar: string;
  projects: DesignProject[];
  trash: DesignProject[];
  isPro: boolean;
  themeMode: ThemeMode;
  language: string;
}

export enum SidebarTab {
  Templates = 'Templates',
  Elements = 'Elements',
  Text = 'Text',
  MagicLayout = 'Magic Layout',
  Uploads = 'Uploads',
  Account = 'Account'
}

export interface SubscriptionStatus {
  isPro: boolean;
  price: string;
}
