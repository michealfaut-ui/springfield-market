export async function onRequest(c){
 const r=await c.next();
 if((r.headers.get('content-type')||'').includes('text/html'))
  return new HTMLRewriter().on('body',{element(e){e.append('<script src="/shop/vip.js"></script>',{html:true})}}).transform(r);
 return r}
