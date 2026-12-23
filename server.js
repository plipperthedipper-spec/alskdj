// Serves the game and runs the party "matchmaking" (PeerJS) server on the same address.
const fs = require('fs');
const path = require('path');
const express = require('express');
const compression = require('compression');
const { ExpressPeerServer } = require('peer');

const app = express();
app.use(compression());

// Tell the game to use this server for parties instead of the public PeerJS one.
const config = "<script>window.FN_PEER={host:location.hostname,port:Number(location.port)||(location.protocol==='https:'?443:80),path:'/peerjs',secure:location.protocol==='https:'};</script>\n";
const game = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8')
  .replace('peer = new Peer(id);', 'peer = new Peer(id, window.FN_PEER);')
  .replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/peerjs/', () => config + '<script src="https://cdnjs.cloudflare.com/ajax/libs/peerjs/');

app.get(['/', '/index.html'], (req, res) => res.type('html').send(game));

const port = process.env.PORT || 3000;
const server = app.listen(port, '0.0.0.0', () => console.log('Game running on port ' + port));
app.use('/peerjs', ExpressPeerServer(server, { path: '/' }));
