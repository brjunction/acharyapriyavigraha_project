"""The days of Gurudeva calendar, worked out for ISKCON Bhubaneswar. For a new year:
     pip install pyswisseph && python tools/calendar/make.py 2028-01-01 2028-12-31
   then copy the output into src/lib/content/calendar-prepared.ts, and let a senior devotee check it before it goes live.
   Checked 2026-12-30: with Bangalore's place, all 26 Ekādaśīs from 15 March 2026 to 18 March 2027 equal those that ISKCON Bangalore published. """
import sys, json, datetime as D
A,Z=map(D.date.fromisoformat,sys.argv[1:3]); sys.argv=['x','0']
import panchang as cal
EK={11:("Pāpamocanī","Kāmadā"),0:("Varūthinī","Mohinī"),1:("Aparā","Pāṇḍava Nirjalā"),2:("Yoginī","Śayana"),3:("Kāmikā","Pavitropanā"),4:("Annadā","Pārśva"),5:("Indirā","Pāśāṅkuśā"),6:("Ramā","Utthāna"),7:("Utpannā","Mokṣadā"),8:("Saphalā","Putradā"),9:("Ṣaṭ-tilā","Bhaimī"),10:("Vijayā","Āmalakī")}
NOON="Fast till noon"
S=lambda n:n-1
K=lambda n:14+n
R=[ # month, tithi, title, kind, fasting
(9,S(5),"Vasanta-pañcamī","festival",None),(9,S(7),"Śrī Advaita Ācārya","appearance",NOON),(9,S(12),"Varāha-dvādaśī, appearance of Lord Varāha","appearance",None),(9,S(13),"Śrī Nityānanda Trayodaśī","appearance",NOON),
(10,K(5),"Śrīla Gurudeva’s disappearance day","disappearance",None),(10,K(5),"Śrīla Bhaktisiddhānta Sarasvatī Ṭhākura","appearance",NOON),(10,K(14),"Śiva-rātri","festival",None),(10,S(15),"Śrī Gaura-pūrṇimā","festival","Fast till moonrise"),
(11,K(1),"Festival of Jagannātha Miśra","festival",None),(11,S(9),"Śrī Rāma-navamī","appearance","Fast till sunset"),
(0,S(3),"Akṣaya-tṛtīyā, Candana-yātrā begins","festival",None),(0,S(14),"Śrī Nṛsiṁha-caturdaśī","appearance","Fast till dusk"),
(1,S(13),"Pānihāṭi Ciḍā-dahi Utsava","festival",None),(1,S(15),"Snāna-yātrā of Lord Jagannātha","festival",None),
(2,K(15),"Śrīla Bhaktivinoda Ṭhākura","disappearance",NOON),(2,S(1),"Guṇḍicā-mārjana","festival",None),(2,S(2),"Ratha-yātrā","festival",None),(2,S(10),"Return Ratha-yātrā","festival",None),(2,S(15),"Guru-pūrṇimā, Cāturmāsya begins","festival",None),
(3,S(11),"Jhūlana-yātrā begins","festival",None),(3,S(15),"Śrī Balarāma-pūrṇimā","appearance",NOON),
(4,K(8),"Śrī Kṛṣṇa Janmāṣṭamī","appearance","Fast till midnight"),(4,K(9),"Śrīla Prabhupāda","appearance",NOON),(4,K(9),"Nandotsava","festival",None),(4,S(8),"Śrī Rādhāṣṭamī","appearance",NOON),(4,S(12),"Vāmana-dvādaśī, appearance of Lord Vāmana","appearance",None),(4,S(13),"Śrīla Bhaktivinoda Ṭhākura","appearance",NOON),(4,S(14),"Śrīla Haridāsa Ṭhākura","disappearance",None),
(5,S(10),"Vijayā-daśamī","festival",None),(5,S(15),"Śarat-pūrṇimā, Kārtika begins","festival",None),
(6,K(8),"Bahulāṣṭamī, appearance of Rādhā-kuṇḍa","festival",None),(6,K(15),"Dīpāvalī","festival",None),(6,S(1),"Govardhana-pūjā","festival",None),(6,S(4),"Śrīla Prabhupāda","disappearance",NOON),(6,S(8),"Gopāṣṭamī","festival",None),(6,S(11),"Śrīla Gaurakiśora Dāsa Bābājī","disappearance",None),(6,S(15),"Kṛṣṇa Rāsa-yātrā, Kārtika ends","festival",None),
(8,K(4),"Śrīla Bhaktisiddhānta Sarasvatī Ṭhākura","disappearance",NOON),(8,S(15),"Puṣya-abhiṣeka","festival",None)]
days={}; d=A-D.timedelta(2)
while d<=Z+D.timedelta(2):
    a=cal.day(d); a['m'],_=cal.masa(a['s']); days[d]=a; d+=D.timedelta(1)
out=[]
def add(date,title,kind,fasting=None,paran=None,description=None): out.append([str(date),title,kind,fasting,paran,description])
for m,t,title,kind,fast in R:
    prev=None
    for d,a in days.items():
        if prev and A<=d<=Z and ((a['t']==t and prev['t']!=t) or (a['t']==(t+1)%30 and prev['t']==(t-1)%30)):
            mm=a['m'] if a['t']==t or t in (0,15) else prev['m']
            if mm==m: add(d,title,kind,fast)
        prev=a
for f,E,n in cal.ekadasis(A,Z):
    if not A<=f<=Z: continue
    m,_=cal.masa(cal.rise(f)); a,b=cal.parana(f,E); maha=n if 'Mah' in n else n+' Mahādvādaśī' if n in ('Unmīlanī','Vyañjulī','Trisprśā','Pakṣa-vardhinī') else None
    add(f,EK[m][0 if E==25 else 1]+' Ekādaśī','ekadashi','Fast from grains and beans',a+'–'+b,maha)
for y in range(A.year,Z.year+1):
    if A<=D.date(y,9,2)<=Z: add(D.date(y,9,2),'Śrīla Gurudeva’s appearance day','appearance',None,None,'He appeared on 2 September 1929 in Jagannāthapura, Odisha.')
out.sort(key=lambda e:(e[0],0 if 'Gurudeva' in e[1] else 1))
sel=[days[d] for d in sorted(days) if A<=d<=Z]
D36='0123456789abcdefghijklmnopqrstuvwxyz'
print(f'export const FROM = "{A}";')
print('/** The tithi at sunrise of each day from FROM, one sign a day: 0 is śukla pratipadā, e pūrṇimā, t amāvasyā (base 36). */')
print('export const TITHI = "'+''.join(D36[a['t']] for a in sel)+'";')
print('/** The Gauḍīya month of each day: 0 is Viṣṇu, b Govinda. */')
print('export const MASA = "'+''.join(D36[(a['m']+1)%12] for a in sel)+'";')
print('/** date, title, kind, fasting, break fast (next day), note */')
print('export const PREPARED: [string, string, string, string | null, string | null, string | null][] = [')
for e in out: print('  '+json.dumps(e,ensure_ascii=False)+',')
print('];')
