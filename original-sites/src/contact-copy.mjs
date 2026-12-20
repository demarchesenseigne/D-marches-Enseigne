const fields=['title','intro','name','email','address','addressHint','services','mode','modeNote','extra','extraHint','files','photo','photoHint','docs','docHint','notes','question','send','privacy','invalid','size','fail','done','reply','again','sending','photoAdd','docsAdd','remove','optional','duration','cta1','cta2','cta3','cta4','cta5']
const copy={
fr:[
'Parlons de votre projet.','Quelques informations suffisent pour obtenir un devis ou poser une question.',
'Prénom et nom','Adresse e-mail','Adresse du commerce','N° et rue, code postal, ville',
'Votre projet','Accompagnement souhaité','Les plans à la carte sont livrés sans dépôt. Les formules combinées incluent le dépôt et le suivi.',
'Autre demande','Décrivez votre besoin en quelques mots.',
'Photos et documents','Photo de la devanture','Une photo récente de face, avec toute la façade.',
'Autres documents','Maquette de l’enseigne, fiche matériaux, plan de façade, croquis ou courrier de la mairie.',
'Message ou question','Une précision, un délai à respecter ou une question ?','Envoyer ma demande',
'Ces informations servent uniquement à étudier votre demande et à vous recontacter.',
'Choisissez une prestation ou cochez « Autre demande ».','Vérifiez les formats et la taille des fichiers.','Envoi impossible. Réessayez ou écrivez-nous par e-mail.',
'Demande bien reçue','Nous vous répondrons par e-mail sous 24 h.','Nouvelle demande','Envoi en cours…','Ajouter une photo','Joindre des fichiers','Retirer','Facultatif','3 à 7 jours ouvrés',
'Choisir les plans seuls','Confier le dépôt','Choisir ce document','Choisir cette formule','Nous contacter'],
en:[
'Let’s discuss your project.','Tell us a little about your project for a quote or ask us a question.',
'Full name','Email address','Shop address','Street, postcode and town',
'Your project','Level of support','Individual drawings exclude filing. Packages include filing and follow-up.',
'Other request','Briefly describe what you need.',
'Photos and documents','Current shopfront photo','One recent front view of the entire shopfront.',
'Supporting documents','Sign design, materials, dimensions, sketch or council letter.',
'Message or question','Any details, deadlines or questions?','Send my request',
'We only use this information to review your request and contact you.',
'Choose a service or select “Other request”.','Check the file types and sizes.','We could not send your request. Try again or email us.',
'Request received','We’ll reply by email within 24 hours.','New request','Sending…','Add a photo','Attach files','Remove','Optional','3 to 7 working days',
'Choose drawings only','Include filing','Choose this document','Choose this package','Contact us'],
zh:[
'聊聊您的项目','填写基本信息，即可申请报价或向我们咨询。',
'姓名','邮箱','店铺地址','门牌号、街道、邮编和城市',
'您需要的服务','服务方式','单项制图不含代交。组合服务已含代交和跟进。',
'其他需求','请简要说明您的需求。',
'照片和资料','店铺现状照片','请上传一张近期拍摄的正面照片，包含完整门面。',
'补充资料','招牌设计稿、材质说明、门面尺寸图、草图或市政府来函。',
'留言或问题','如有补充信息、时间要求或疑问，请在这里填写。','提交需求',
'所填信息仅用于了解您的需求及与您联系。',
'请选择一项服务，或勾选「其他需求」。','请检查文件格式、数量和大小。','提交失败，请重试或直接给我们发邮件。',
'已收到您的需求','我们将在 24 小时内通过邮件回复您。','填写新需求','正在提交…','添加照片','添加附件','移除','选填','3–7 个工作日',
'选择仅制图','委托代办','选择此图纸','选择此套餐','联系我们'],
tr:[
'Projenizi konuşalım.','Teklif almak veya soru sormak için projenizi kısaca anlatın.',
'Ad ve soyad','E-posta','İş yeri adresi','Sokak, numara, posta kodu ve şehir',
'Projeniz','Hizmet tercihiniz','Tekil çizimlerde başvuru yoktur. Paketlere başvuru ve takip dâhildir.',
'Diğer talep','İhtiyacınızı kısaca açıklayın.',
'Fotoğraf ve belgeler','Mevcut cephe fotoğrafı','Tüm cepheyi önden gösteren güncel bir fotoğraf.',
'Ek belgeler','Tabela tasarımı, malzeme bilgisi, ölçülü çizim, kroki veya belediye yazısı.',
'Mesaj veya soru','Eklemek istediğiniz ayrıntılar, tarihler veya sorular','Talebimi gönder',
'Bilgileriniz yalnızca talebinizi incelemek ve size ulaşmak için kullanılır.',
'Bir hizmet seçin veya diğer talebi işaretleyin.','Dosya türlerini ve boyutlarını kontrol edin.','Gönderilemedi. Tekrar deneyin veya bize e-posta yazın.',
'Talebiniz alındı','24 saat içinde e-posta ile yanıt vereceğiz.','Yeni talep','Gönderiliyor…','Fotoğraf ekle','Dosya ekle','Kaldır','İsteğe bağlı','3–7 iş gününde',
'Yalnızca çizim seç','Başvuru dâhil','Bu belgeyi seç','Bu paketi seç','Bize ulaşın'],
ar:[
'حدّثنا عن مشروعك','نحتاج إلى بعض التفاصيل لإعداد عرض سعر أو الإجابة عن سؤالك.',
'الاسم الكامل','البريد الإلكتروني','عنوان المحل','رقم المبنى والشارع والرمز البريدي والمدينة',
'مشروعك','نوع الخدمة المطلوبة','المخططات الفردية لا تشمل التقديم. الباقات تشمل التقديم والمتابعة.',
'طلب آخر','صف احتياجاتك بإيجاز.',
'الصور والمستندات','صورة الواجهة الحالية','صورة حديثة من الأمام تُظهر الواجهة بالكامل.',
'مستندات إضافية','تصميم اللافتة والمواد أو مخطط بالأبعاد أو رسم أو مراسلات البلدية.',
'رسالة أو سؤال','هل لديك تفاصيل أو موعد محدد أو استفسار؟','إرسال الطلب',
'نستخدم هذه المعلومات لدراسة طلبك والتواصل معك فقط.',
'اختر خدمة أو حدّد طلبًا آخر.','تحقق من نوع الملفات وحجمها.','تعذّر الإرسال. حاول مجددًا أو راسلنا عبر البريد الإلكتروني.',
'تلقّينا طلبك','سنرد عبر البريد الإلكتروني خلال 24 ساعة.','طلب جديد','جارٍ الإرسال…','إضافة صورة','إرفاق ملفات','إزالة','اختياري','3 إلى 7 أيام عمل',
'المخططات فقط','توكيلنا بالتقديم','اختيار المستند','اختيار الباقة','تواصل معنا']
}
export function localCopy(l){
  if(fields.length!==copy[l].length)throw new Error(l)
  return Object.fromEntries(fields.map((f,i)=>[f,copy[l][i]]))
}
