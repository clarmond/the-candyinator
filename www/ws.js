ws = new Claws()
ws.on('message', (data) => {
    console.log('Received this data', data)
});
ws.start()
