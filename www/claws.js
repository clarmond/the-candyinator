class Claws {
    constructor(host = 'localhost', port = '7777') {
        this.host = host;
        this.port = port
        this.eventHandlers = {}
    }

    start() {
        this.websocket = new WebSocket(`ws://${this.host}:${this.port}`);

        this.websocket.addEventListener('message', (message) => {
            const { event, data } = JSON.parse(message.data);
            if (event in this.eventHandlers) {
                this.eventHandlers[event](data);
            }
        })
    }

    on(eventName, callback) {
        this.eventHandlers[eventName] = callback
    }

    emit(event, optionalData = {}) {
        const data = {
            event,
            data: optionalData
        }
        if ((this.websocket.readyState === this.websocket.CLOSING) ||
            (this.websocket.readyState === this.websocket.CLOSED)) {
                this.start();
            }
        if (this.websocket.readyState === this.websocket.CONNECTING) {
            window.setTimeout(() => {
                this.emit(event, optionalData);
            }, 100);
            return;
        }
        this.websocket.send(JSON.stringify(data));
    }
}
