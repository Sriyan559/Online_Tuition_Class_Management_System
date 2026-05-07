import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

class WebSocketService {
    constructor() {
        this.client = null;
        this.connectedPromise = null;
    }

    connect() {
        if (this.client && this.client.connected) return this.connectedPromise;

        this.client = new Client({
            webSocketFactory: () => new SockJS('http://localhost:8081/ws'),
            debug: function (str) {
                console.log(str);
            },
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
        });

        this.connectedPromise = new Promise((resolve, reject) => {
            this.client.onConnect = (frame) => {
                console.log('Connected: ' + frame);
                resolve();
            };
            this.client.onStompError = (frame) => {
                console.error('Broker reported error: ' + frame.headers['message']);
                console.error('Additional details: ' + frame.body);
                reject(frame);
            };
        });

        this.client.activate();
        return this.connectedPromise;
    }

    subscribe(topic, callback) {
        if (!this.client || !this.client.connected) {
            console.error('Stomp client is not connected!');
            return null;
        }
        return this.client.subscribe(topic, (message) => {
            callback(message.body);
        });
    }

    disconnect() {
        if (this.client !== null) {
            this.client.deactivate();
        }
        console.log('Disconnected');
    }
}

const webSocketService = new WebSocketService();
export default webSocketService;
