(()=>{
 const original=window.fetch.bind(window),parentAuth=window.parent!==window?window.parent.pixelStudyAuth:null;
 if(!parentAuth){location.replace('./');return}
 window.pixelStudyStorageKey=parentAuth.storageKey;
 window.fetch=(resource,options={})=>{
  const url=new URL(typeof resource==='string'||resource instanceof URL?resource:resource.url,location.href);
  if(url.origin===location.origin&&url.pathname.startsWith('/api/'))return parentAuth.request(url.pathname+url.search,options);
  return original(resource,options);
 };
})();
