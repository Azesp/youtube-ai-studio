export function googleClient({clientId,clientSecret,request=fetch}) {
 async function json(url,options) {
 const response=await request(url,{...options,redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!response.ok) throw new Error('Google request failed');
 return response.json();
 }
 return {
 exchange({code,verifier,redirectUri}) {
 return json('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({client_id:clientId,client_secret:clientSecret,code,code_verifier:verifier,redirect_uri:redirectUri,grant_type:'authorization_code'})});
 },
 async channels(accessToken) {
 const data=await json('https://www.googleapis.com/youtube/v3/channels?part=id,snippet&mine=true&maxResults=50',{headers:{Authorization:'Bearer '+accessToken}});
 if(data.nextPageToken || !Array.isArray(data.items)) throw new Error('Ambiguous channels');
 return data.items.map(x=>({id:x.id,title:x.snippet?.title}));
 }
 };
}
