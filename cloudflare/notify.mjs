const reference = id => id.slice(0,8).toUpperCase();

function message([id, created, name, email, address, mode, services, other, note, files]) {
  const date = new Intl.DateTimeFormat('fr-FR', {
    dateStyle:'long', timeStyle:'long', timeZone:'Europe/Paris'
  }).format(created);
  const documents = JSON.parse(files).map((file,i) =>
    (i+1)+'. '+file.title+' ('+file.type.toUpperCase()+') — R2 : '+id+'/'+i);
  // Plain text only. Never derive links from the incoming Host header.
  return {
    from:'Démarches Enseigne <notifications@mail.demarchesenseigne.fr>',
    to:['demarchesenseigne@gmail.com'],
    reply_to:email,
    subject:'Nouvelle demande n° '+reference(id)+' — Démarches Enseigne',
    text:[
      'DEMANDE N° '+reference(id), 'Reçue le '+date+' (heure de Paris)',
      'Identifiant complet : '+id,
      '', 'COORDONNÉES', 'Nom : '+name, 'Courriel : '+email,
      'Adresse du commerce : '+address,
      '', 'PRESTATIONS', mode, services,
      '', 'AUTRE DEMANDE', other || 'Aucune',
      '', 'MESSAGE DU CLIENT', note || 'Aucun message',
      '', 'PIÈCES JOINTES', documents.join('\n') || 'Aucune',
      ...(documents.length ? [
        'Accès privé : connectez-vous à Cloudflare, ouvrez R2 puis demarches-enseigne-files et recherchez la clé indiquée pour chaque fichier.',
        'Si votre espace administrateur est activé : https://demarchesenseigne.fr/demandes'
      ] : [])
    ].join('\n')
  };
}

export async function notify(row,key) {
  const id=row[0];
  let reason='missing_secret';
  try {
    if(key) {
      reason='format';
      const body=JSON.stringify(message(row));
      for(let attempt=0;attempt<2;attempt++) {
        try {
          const response=await fetch('https://api.resend.com/emails',{
            method:'POST', redirect:'manual', signal:AbortSignal.timeout(6000),
            headers:{Authorization:'Bearer '+key.trim(),'Content-Type':'application/json',
              'Idempotency-Key':'demande/'+id},
            body
          });
          if(response.ok)return;
          reason=response.status;
          if(reason!==429 && reason<500)break;
        } catch (error) { reason=error instanceof TypeError?'request_type':'network'; }
        if(!attempt)await new Promise(resolve=>setTimeout(resolve,1100));
      }
    }
  } catch { /* Never log request bodies, provider responses or thrown messages. */ }
  console.error('demande_notification_failed',{reference:reference(id),reason});
}
