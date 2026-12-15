// No backend endpoints exist in this static publication. No audio can play.
window.JITTA_RADIO={create(){const root=document.createElement('div');root.hidden=true;root._pause=()=>{};root._setVisible=()=>{};root._destroy=()=>{};return root;}};
HTMLMediaElement.prototype.play=function(){return Promise.reject(new DOMException('Silent teaser','NotAllowedError'));};
