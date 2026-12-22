(()=>{
 try{if(localStorage.getItem('vip'))return}catch(e){}
 const d=document.createElement('div');
 d.style.cssText='position:fixed;inset:0;z-index:99;overflow:auto;background:#fed90f;display:flex;padding:20px;text-align:center';
 d.innerHTML='<div style="margin:auto;background:#fff;border:4px solid #222;border-radius:24px;padding:20px;max-width:360px;box-shadow:6px 6px 0 #222"><div style="font-size:60px">🍩</div><h2 style="margin:0 0 8px">Accède à la gourmandise</h2><p>Springfield Shop : gourmandises, claviers, formations.</p><input id="vt" type="tel" placeholder="06 12 34 56 78" style="box-sizing:border-box;width:100%;padding:12px;font-size:18px;border:3px solid #222;border-radius:14px"><label style="display:block;text-align:left;font-size:13px;margin:10px 0"><input type="checkbox" id="vc"> J’accepte que Springfield Shop garde mon numéro pour m’envoyer ses offres par SMS ou appel. Je peux me désinscrire à tout moment (STOP).</label><button id="vo" style="width:100%;padding:14px;border:3px solid #222;border-radius:30px;background:#f58220;color:#fff;font-size:18px">Entrer avec les offres</button><button id="vs" style="margin-top:12px;background:none;border:0;text-decoration:underline;font-size:15px">Entrer sans numéro</button></div>';
 document.body.appendChild(d);
 const close=()=>{try{localStorage.setItem('vip','1')}catch(e){}d.remove()};
 d.querySelector('#vs').onclick=close;
 d.querySelector('#vo').onclick=async()=>{
  if(!d.querySelector('#vc').checked)return alert('Coche la case pour recevoir les offres.');
  const r=await fetch('/api/vip',{method:'POST',body:JSON.stringify({tel:d.querySelector('#vt').value})});
  if(r.ok)close();else alert('Numéro invalide');
 };
})();
