import { Client, Session } from '@heroiclabs/nakama-js';
import type { Match, Socket } from '@heroiclabs/nakama-js';

const USE_SSL = false;
const NAKAMA_PORT = "7350";
const NAKAMA_URL = "127.0.0.1";
const SERVER_KEY = "defaultkey";

class NakamaService {
    client: Client;
    session: Session | null = null;
    socket: Socket | null = null;
    
    constructor() {
        this.client = new Client(SERVER_KEY, NAKAMA_URL, NAKAMA_PORT, USE_SSL);
    }

    async authenticate(username: string): Promise<Session> {
        // Simple device auth using the username itself as device ID for demo purposes
        // In reality, you'd generate a real UUID for device id and let user set their username
        const deviceId = btoa(username + "_device_id"); 
        
        this.session = await this.client.authenticateDevice(deviceId, true, username);
        
        localStorage.setItem("nakamaToken", this.session.token);
        
        // Initialize socket
        this.socket = this.client.createSocket(USE_SSL, false);
        await this.socket.connect(this.session, true);
        
        return this.session;
    }
    
    async restoreSession(): Promise<Session | null> {
        const token = localStorage.getItem("nakamaToken");
        if (!token) return null;
        
        // We restore it
        const session = Session.restore(token, "");
        // check if token is expired
        if (session.isexpired(Math.floor(Date.now() / 1000))) {
             localStorage.removeItem("nakamaToken");
             return null;
        }
        
        this.session = session;
        
        this.socket = this.client.createSocket(USE_SSL, false);
        await this.socket.connect(this.session, true);
        
        return this.session;
    }

    async findMatch(): Promise<Match> {
        if (!this.session || !this.socket) throw new Error("Not connected");
        
        // Use RPC to find or create match
        const response = await this.client.rpc(this.session, "find_match", {});
        const payloadObj = typeof response.payload === 'string' ? JSON.parse(response.payload) : response.payload;
        const matchId = payloadObj ? payloadObj.matchId : null;
        
        if (!matchId) throw new Error("Match could not be found or created");

        return await this.socket.joinMatch(matchId);
    }
    
    disconnect() {
        if (this.socket) {
             this.socket.disconnect(false);
        }
        this.session = null;
        localStorage.removeItem("nakamaToken");
    }
}

export const nakama = new NakamaService();
