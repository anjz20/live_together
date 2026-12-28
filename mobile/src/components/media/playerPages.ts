import { PAGE_ORIGIN } from './webView';

/**
 * Two tiny pages with one shared language, built on the players YouTube and Spotify publish for embedding.
 * In:  window.command({ play, pause, seek, load })
 * Out: { type: 'ready' } | { type: 'tick', playing, position, duration, ended } | { type: 'error', code }
 */
const page = (style: string, body: string) => `<!DOCTYPE html>
<html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<meta name="referrer" content="strict-origin-when-cross-origin">
<style>html,body{margin:0;height:100%;background:transparent;overflow:hidden}${style}</style>
</head><body>${body}</body></html>`;

const SEND = 'var send=function(m){window.ReactNativeWebView.postMessage(JSON.stringify(m))};';

export const youtubePage = (videoId: string) =>
  page(
    '#player{position:absolute;inset:0;width:100%;height:100%}',
    `<div id="player"></div><script>
${SEND}
var player,ready=false;
function report(){
  if(!ready)return;
  var s=player.getPlayerState();
  send({type:'tick',playing:s===1,buffering:s===3,position:player.getCurrentTime()||0,duration:player.getDuration()||0,ended:s===0});
}
window.onYouTubeIframeAPIReady=function(){
  player=new YT.Player('player',{
    width:'100%',height:'100%',videoId:${JSON.stringify(videoId)},
    playerVars:{playsinline:1,rel:0,modestbranding:1,origin:${JSON.stringify(PAGE_ORIGIN)}},
    events:{
      onReady:function(){ready=true;send({type:'ready'});report();},
      onStateChange:report,
      onError:function(e){send({type:'error',code:e.data});}
    }
  });
};
setInterval(report,1000);
window.command=function(c){
  if(!ready)return;
  if(c.load){player.cueVideoById(c.load,c.seek||0);}
  else if(c.seek!==undefined)player.seekTo(c.seek,true);
  if(c.play)player.playVideo();
  if(c.pause)player.pauseVideo();
};
</script><script src="https://www.youtube.com/iframe_api"></script>`,
  );

export const spotifyPage = (uri: string) =>
  page(
    'iframe{border-radius:14px!important}',
    `<div id="player"></div><script>
${SEND}
var player,ready=false,playing=false,last=null;
// Spotify only speaks when something changes, so its last word is repeated to keep both players alike.
setInterval(function(){if(last)send(last);},1000);
window.onSpotifyIframeApiReady=function(api){
  api.createController(document.getElementById('player'),{uri:${JSON.stringify(uri)},width:'100%',height:152},function(controller){
    player=controller;
    controller.addListener('ready',function(){ready=true;send({type:'ready'});});
    controller.addListener('playback_update',function(e){
      var d=e.data;playing=!d.isPaused;
      last={type:'tick',playing:playing,buffering:!!d.isBuffering,position:(d.position||0)/1000,duration:(d.duration||0)/1000,ended:d.isPaused&&d.duration>0&&d.position>=d.duration-400};
      send(last);
    });
  });
};
window.command=function(c){
  if(!ready)return;
  if(c.load)player.loadUri(c.load);
  if(c.seek!==undefined)player.seek(Math.floor(c.seek));
  if(c.play&&!playing)player.resume?player.resume():player.togglePlay();
  if(c.pause&&playing)player.pause();
};
</script><script src="https://open.spotify.com/embed/iframe-api/v1" async></script>`,
  );
