const Playlist = require('../models/playlist-model')
/*
    This is our back-end API. It provides all the data services
    our database needs. Note that this file contains the controller
    functions for each endpoint.
    
    @author McKilla Gorilla
*/
const isValidIndex = (i, arr) => i != null && Number.isInteger(i) && i >= 0 && i < arr.length;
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
deleteList = async (req, res) => {
    try {
        const list = await Playlist.findOne({ _id: req.params.id });
        if (!list) {
            return res.status(404).json({
                success: false,
                message: 'Playlist not found!',
            });
        }
        await list.deleteOne()
        return res.status(200).json({
            success: true,
            message: 'Playlist deleted successfully!',
        });
    } catch (err) {
        console.error('Error updating playlist:', err);
        return res.status(400).json({
            success: false,
            message: 'Playlist Not Updated!',
            error: err.message,
        });
    }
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
queryName = async (req, res) => {
    try {
        // console.log(req);
        const startsWith = req.body.startsWith;
        if (!startsWith) {
            return res.status(400).json({
                success: false,
                message: "Missing query string",
            });
        }

        const regex = new RegExp('^' + startsWith, 'i');
        const playlists = await Playlist.find({ name: { $regex: regex } });

        return res.status(200).json({
            success: true,
            playlists,
        });
    } catch (err) {
        console.error('Error fetching playlists:', err);
        return res.status(400).json({ success: false, error: err.message });
    }
}
function removeDups(arr){
    return Array.from(
        new Map(arr.map(song => [`${song.title}-${song.artist}-${song.year}`, song])).values()
    )
}
querySongs = async (req, res) => {
    try {
        const {title, artist, year} = req.body;
        const playlists = await Playlist.find({}, { songs: 1, _id: 0 });
        let songs = playlists.flatMap(p => p.songs);
        songs = songs.filter(song => {
            const titleMatch = !title || song.title === title;
            const artistMatch = !artist || song.artist === artist;
            const yearMatch = !year || song.year === year;
            return titleMatch && artistMatch && yearMatch;
        });
        cleanedSongs = removeDups(songs);
        return res.status(200).json({
            success: true,
            songs: cleanedSongs
        });
    } catch (err){
        console.error('Error fetching playlists:', err);
        return res.status(400).json({ success: false, error: err.message });
    } 
}
function moveSong(start, end, list) {
    const songs = list.songs;
    // console.log(songs);
    // console.log("test");
    const [moved] = songs.splice(start, 1);
    songs.splice(end, 0, moved);
}
const paramFailResp = (res, list) => {
    res.status(400).json({
        success: false,
        message: 'Playlist Not Updated!',
        playlist: list,
    });
}
const successResp = (res, list) => {
    res.status(200).json({
        success: true,
        message: 'Playlist Updated!',
        playlist: list,
    });
}
updateSongs = async (req, res) => {
    try {
        const list = await Playlist.findOne({ _id: req.params.id });
        if(!list){
            return res.status(404).json({ success: false, message: 'Playlist not found' });
        }     
        const body = req.body;
        const type = body.type;
        // console.log(list.songs); 
        switch(type){
            case "add":
                console.log(list.songs.length);
                if((body.index == 0 || isValidIndex(body.index - 1, list.songs)) && body.song){
                    list.songs.splice(body.index, 0, body.song);
                    await list.save();

                    return successResp(res, list);
                } else {
                    return paramFailResp(res, list);
                }
            case "remove":
                if(isValidIndex(body.index, list.songs)){
                    list.songs.splice(body.index, 1);
                    await list.save();

                    return successResp(res, list);
                } else {
                    return paramFailResp(res, list);
                }
            case "move":
                if(isValidIndex(body.start, list.songs) && isValidIndex(body.end, list.songs)){
                    moveSong(body.start, body.end, list);
                    await list.save();

                    return successResp(res, list);
                } else {
                    return paramFailResp(res, list);
                }
            case "edit":
                if(isValidIndex(body.index, list.songs) && body.song != null){
                    list.songs.splice(body.index, 1, body.song); 
                    await list.save();

                    return successResp(res, list);
                } else {
                    return paramFailResp(res, list);
                }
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
    updateSongs,
    deleteList,
    querySongs,
    queryName
}
