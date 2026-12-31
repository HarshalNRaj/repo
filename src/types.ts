export interface FriendProfile {
  id: string;
  name: string;
  label: string;
  greeting: string;
  photoUrl: string;
  photoCaption: string;
  quote: string;
  letter: string;
  wish: string;
  signature: string;
  starX: number; // percentage 12..88
  starY: number; // percentage 16..82
  starSize: 'sm' | 'md' | 'lg';
  createdAt: string;
}

export interface MainLetter {
  title: string;
  greeting: string;
  body: string;
  closing: string;
  signature: string;
}

export interface WishStar {
  id: string;
  title: string;
  message: string;
  x: number;
  y: number;
}

export interface CapsuleStatus {
  unlocked: boolean;
  serverNowIso: string;
  serverNowMs: number;
  serverTimeIst: string;
  unlockIso: string;
  unlockTimeIst: string;
  unlockEpochMs: number;
  remainingMs: number;
  friendCount: number;
  hasPasscode: boolean;
}

export interface CapsulePayload {
  unlocked: boolean;
  isPreview?: boolean;
  status: CapsuleStatus;
  mainLetter: MainLetter | null;
  friends: FriendProfile[];
  quotes: string[];
  wishes: WishStar[];
}
