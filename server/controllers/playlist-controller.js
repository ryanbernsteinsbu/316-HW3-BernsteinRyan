const Playlist = require('../models/playlist-model')
/*
    This is our back-end API. It provides all the data services
    our database needs. Note that this file contains the controller
    functions for each endpoint.
    
    @author McKilla Gorilla
*/
createPlaylist = (req, res) => {
    const body = req.body;
    console.log("createPlaylist body: " + body);

    if (!body) {
        return res.status(400).json({
            success: false,
            error: 'You must provide a Playlist',
        })
    }

    const playlist = new Playlist(body);
    console.log("playlist: " + JSON.stringify(body));
    if (!playlist) {
        return res.status(400).json({ success: false, error: err })
    }

    playlist
        .save()
        .then(() => {
            return res.status(201).json({
                success: true,
                playlist: playlist,
                message: 'Playlist Created!',
            })
        })
        .catch(error => {
            return res.status(400).json({
                error,
                message: 'Playlist Not Created!',
            })
        })
}
readPlaylistById = async (req, res) => {
    await Playlist.findOne({ _id: req.params.id }, (err, list) => {
        if (err) {
            return res.status(400).json({ success: false, error: err })
        }

        return res.status(200).json({ success: true, playlist: list })
    }).catch(err => console.log(err))
}
readAllPlaylists = async (req, res) => {
    await Playlist.find({}, (err, playlists) => {
        if (err) {
            return res.status(400).json({ success: false, error: err })
        }
        if (!playlists.length) {
            return res
                .status(404)
                .json({ success: false, error: `Playlists not found` })
        }
        return res.status(200).json({ success: true, data: playlists })
    }).catch(err => console.log(err))
}
readPlaylistPairs = async (req, res) => {
    await Playlist.find({}, (err, playlists) => {
        if (err) {
            return res.status(400).json({ success: false, error: err })
        }
        if (!playlists.length) {
            return res
                .status(404)
                .json({ success: false, error: 'Playlists not found' })
        }
        else {
            // PUT ALL THE LISTS INTO ID, NAME PAIRS
            let pairs = [];
            for (let key in playlists) {
                let list = playlists[key];
                let pair = {
                    _id: list._id,
                    name: list.name
                };
                pairs.push(pair);
            }
            return res.status(200).json({ success: true, idNamePairs: pairs })
        }
    }).catch(err => console.log(err))
}
updatePlaylist = async (req, res) => {
    await Playlist.findOne({ _id: req.params.id }, (err, list) => {
        if (err) {
            return res.status(400).json({ success: false, error: err })
        }
        if(!list){
            return res.status(404).json({ success:false, error:err})
        }
        //okay now we have playlist
        const body = req.body;
        //just in case we wont more things later
        if(body.name){
            list.name = body.name;
        }
        list
            .save()
            .then(() => {
                return res.status(200).json({
                    success: true,
                    playlist: list,
                    message: 'Playlist Created!',
                })
            })
            .catch(error => {
                return res.status(400).json({
                    error,
                    message: 'Playlist Not Updated!',
                })
            })
    })
}
updateSongs = async (req, res) => {
    try {
        const list = await Playlist.findOne({ _id: req.params.id });
        if(!list){
            return res.status(404).json({ success: false, message: 'Playlist not found' });
        }     
        const body = req.body;
        const type = body.type;
        
        switch(type){
            case "add":
                if(body.song){
                    list.songs.push(body.song);
                    await list.save();

                    return res.status(200).json({
                        success: true,
                        message: 'Playlist Updated!',
                        playlist: list,
                    });
                } else {
                    return res.status(400).json({
                        success: false,
                        message: 'Playlist Not Updated!',
                        playlist: list,
                    });
                }
            case "remove":
                if(body.index != null && body.index > -1 && body.index < list.songs.length){
                    list.songs.splice(body.index, 1);
                    await list.save();

                    return res.status(200).json({
                        success: true,
                        message: 'Playlist Updated!',
                        playlist: list,
                    });
                } else {
                    return res.status(400).json({
                        success: false,
                        message: 'Playlist Not Updated!',
                        playlist: list,
                    });
                }
            case "move":
                break;
            case "edit":
                break;
            default:
                return res.status(404).json({
                    success: false,
                    message: 'Unexpected Update Type' });
        }
    } catch (err) {
        console.error('Error updating playlist:', err);
        return res.status(400).json({
            success: false,
            message: 'Playlist Not Updated!',
            error: err.message,
        });
    } 
}
module.exports = {
    createPlaylist,
    readAllPlaylists,
    readPlaylistPairs,
    readPlaylistById,
    updatePlaylist,
}
