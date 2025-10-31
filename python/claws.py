import asyncio
import json
import websockets

class Claws:
    def __init__(self, host = "localhost", port=7777, timeout=None) -> None:
        self.host = host
        self.port = port
        self.timeout = timeout
        self.__queue = []
        self.__handlers = {}
        pass

    async def __recv(self, websocket):
        try:
            incoming = await asyncio.wait_for(websocket.recv(), timeout=0.1)
            print("<<<", incoming)
            json_data = self.__json_loads_safe(incoming)
            if json_data != None:
                event = json_data["event"]
                data = json_data["data"]
                if event in self.__handlers:
                    self.__handlers[event](data)
                pass
        except asyncio.TimeoutError:
            pass
        await asyncio.sleep(0.1)

    async def __send(self, websocket):
        outgoing = None
        if len(self.__queue) > 0:
            outgoing = self.__queue.pop(0)
        if outgoing != None:
            print(">>>", outgoing)
            await websocket.send(json.dumps(outgoing))

    async def __handler(self, websocket, path):
        while True:
            send_task = asyncio.create_task(self.__send(websocket))
            await send_task
            recv_task = asyncio.create_task(self.__recv(websocket))
            await recv_task

    def __json_loads_safe(self, data):
        try:
            return json.loads(data)
        except (ValueError, TypeError):
            return None
        
    def emit(self, event, data):
        packet = {
            "event": event,
            "data": data
        }
        self.__queue.append(packet)

    def on(self, event, handler):
        self.__handlers[event] = handler
        
    async def start(self):
        server = await websockets.serve(ws_handler=self.__handler, 
                                        host=self.host, 
                                        port=self.port,
                                        open_timeout=self.timeout)
        print(f"Websockets server runninng on ws://{self.host}:{self.port}")
        await server.wait_closed()

