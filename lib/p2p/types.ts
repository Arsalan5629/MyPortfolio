 







export type PeerRole = 'visitor' | 'host';

export type PresenceStatus = 'online' | 'away' | 'offline';

export type ConnectionState =
  | 'idle'
  | 'checking-presence'
  | 'signaling'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'failed';

export type P2PMessageStatus = 'sent' | 'delivered' | 'read';

export interface P2PMessage {
  id: string;
  sender: PeerRole;
  senderName?: string;  
  text: string;
  audioData?: string;  
  audioDuration?: number;  
  timestamp: number;
  verified?: boolean;  
  status?: P2PMessageStatus;  
}

export type SignalType =
  | 'offer'
  | 'answer'
  | 'ice-candidate'
  | 'chat-message'
  | 'visitor-intro'
  | 'receipt'
  | 'ping-host'
  | 'leave';

export interface ReceiptPayload {
  messageIds: string[];
  status: 'delivered' | 'read';
}

export interface SignalEnvelope {
  id: string;
  channelId: string;
  from: string;
  to: string;
  type: SignalType;
  payload: string;  
  timestamp: number;
}

export interface ChannelPresence {
  channelId: string;
  hostOnline: boolean;
  lastSeenHost: number;
  activeVisitors: number;
}

export interface HostCredentials {
  email: string;
  secretKey: string;
}

export interface VisitorSession {
  id: string;  
  label: string;  
  p2pConnected: boolean;
  messages: P2PMessage[];
  lastActivity: number;
  unreadCount: number;
}
