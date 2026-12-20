(()=>{
 const native=window.fetch.bind(window);
 window.pixelStudyStorageKey='pixelstudy-v1';
 let backend;
 const configured=()=>backend??=(async()=>{const response=await native(new URL('./config.json',location.href),{cache:'no-store'});if(!response.ok)throw Error('AI connection settings are temporarily unavailable.');const config=await response.json();if(!config.apiURL)throw Error('AI is not connected yet. Built-in practice remains available.');const url=new URL(config.apiURL);if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('Invalid AI connection settings.');return url.origin;})();
 window.fetch=async(resource,options={})=>{const url=new URL(typeof resource==='string'||resource instanceof URL?resource:resource.url,location.href);if(url.origin!==location.origin||!/^\/api\//.test(url.pathname))return native(resource,options);const target=(await configured())+url.pathname+url.search;return native(typeof Request!=='undefined'&&resource instanceof Request?new Request(target,resource):target,{...options,credentials:'omit',mode:'cors'});};
})();
