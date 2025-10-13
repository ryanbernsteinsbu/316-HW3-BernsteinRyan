/*
    This is where we'll route all of the received http requests
    into controller response functions.
    
    @author McKilla Gorilla
*/
const express = require('express')
const PlaylistController = require('../controllers/playlist-controller')
const router = express.Router()

// FOR USE WITH PLAYLISTER NOW
router.post('/playlist', PlaylistController.createPlaylist)
router.get('/playlist/:id', PlaylistController.readPlaylistById)
router.get('/playlists', PlaylistController.readAllPlaylists)
router.get('/playlistpairs', PlaylistController.readPlaylistPairs)
router.patch('/playlist/:id', PlaylistController.updatePlaylist)
router.patch('/playlist/:id/songs', PlaylistController.updateSongs)
router.delete('/playlist/:id', PlaylistController.deleteList)
router.get('/playlists/query', PlaylistController.queryName)
router.get('/songs/query', PlaylistController.querySongs)
module.exports = router
