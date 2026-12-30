"""Gauḍīya days for Bhubaneswar: tithi at sunrise, arunodaya (96 min) rule, mahā-dvādaśīs, pāraṇa. Swiss Ephemeris (Moshier)."""
import swisseph as swe, datetime as D, sys, json
LAT,LON,TZ=20.27,85.84,5.5
if len(sys.argv)>2: LAT,LON,TZ=map(float,sys.argv[2].split(','))
F=swe.FLG_MOSEPH; swe.set_sid_mode(swe.SIDM_LAHIRI)
def el(j): return (swe.calc_ut(j,swe.MOON,F)[0][0]-swe.calc_ut(j,swe.SUN,F)[0][0])%360
def ti(j): return int(el(j)//12)              # 0..29, 0 = śukla 1
def nak(j): return int((swe.calc_ut(j,swe.MOON,F|swe.FLG_SIDEREAL)[0][0]%360)//(360/27))
def sunl(j): return swe.calc_ut(j,swe.SUN,F|swe.FLG_SIDEREAL)[0][0]%360
def jd(d,h=0): return swe.julday(d.year,d.month,d.day,h-TZ)
def rise(d,what=swe.CALC_RISE):
    return swe.rise_trans(jd(d,0),swe.SUN,what|swe.BIT_DISC_CENTER,(LON,LAT,45),1013.25,20,F)[1][0]
def hm(j): 
    x=((j+0.5+TZ/24)%1)*1440; x=round(x); return f"{x//60:02d}:{x%60:02d}"
def cross(j,deg,fwd=True):
    """time when elongation reaches deg next after (or last before) j"""
    e=el(j); g=(deg-e)%360 if fwd else -((e-deg)%360)
    t=j+g/12.19
    for _ in range(25):
        x=(deg-el(t)+180)%360-180; t+=x/12.19
    return t
def newmoon(j,fwd): return cross(j,0,fwd)
M=["Viṣṇu","Madhusūdana","Trivikrama","Vāmana","Śrīdhara","Hṛṣīkeśa","Padmanābha","Dāmodara","Keśava","Nārāyaṇa","Mādhava","Govinda"]
def masa(j):
    """gauḍīya month (pūrṇimānta): name index and adhika flag of the amānta month that holds the pakṣa's own new moon"""
    n=newmoon(j,False) if el(j)<180 else newmoon(j,True)
    k=el(j)<180
    # the pūrṇimānta month from pūrṇimā to pūrṇimā is centred on this new moon
    a=int(sunl(n)//30); nx=newmoon(n+5,True); b=int(sunl(nx)//30); pv=newmoon(n-5,False); c=int(sunl(pv)//30)
    if k: return a,(a==b)
    if a==b: return a,True          # dark half before an adhika new moon belongs to the adhika month
    return a,False
def day(d):
    s=rise(d); return dict(d=d,s=s,t=ti(s),ar=ti(s-96/1440),n=nak(s))
def ekadasis(y0,y1):
    d=y0; out=[]
    while d<=y1:
        a=day(d); b=day(d+D.timedelta(1)); c=day(d+D.timedelta(2)); p=day(d-D.timedelta(1))
        for E,DV in ((10,11),(25,26)):
            fast=None; note=''
            started = a['t']==E and p['t']!=E
            skipped = p['t']==E-1 and a['t']==DV      # ekādaśī has no sunrise
            if started:
                if b['t']==E: fast=b['d']; note='Unmīlanī'
                elif a['ar']<E: fast=b['d']; note='daśamī at arunodaya'
                else:
                    fast=a['d']
                    if b['t']==(DV+1)%30 : note='Trisprśā'
                    elif b['t']==DV and c['t']==DV: fast=b['d']; note='Vyañjulī'
            elif skipped: fast=a['d']; note='ekādaśī without sunrise'
            if fast:
                # pakṣa-vardhinī: the pūrṇimā or amāvasyā that follows holds two sunrises
                FM=(DV+3)%30; days=[day(a['d']+D.timedelta(i)) for i in range(2,8)]
                if fast==a['d'] and not skipped and sum(x['t']==FM for x in days)==2: fast=b['d']; note='Pakṣa-vardhinī'
                # nakṣatra dvādaśīs in the bright half
                if E==10 and fast==a['d'] and b['t']==DV:
                    # Jayā, Vijayā, Jayantī, Pāpanāśinī: the star stays from sunrise to sunrise
                    st=swe.rise_trans(jd(b['d'],8),swe.SUN,swe.CALC_SET|swe.BIT_DISC_CENTER,(LON,LAT,45),1013.25,20,F)[1][0]
                    if b['n']==c['n'] and (b['n']==21 or (b['n'] in (6,3,7) and ti(st)==DV)): fast=b['d']; note={6:'Jayā',3:'Jayantī',7:'Pāpanāśinī',21:'Vijayā'}[b['n']]+' Mahādvādaśī'
                out.append((fast,E,note))
        d+=D.timedelta(1)
    return out
def parana(fast,E):
    n=fast+D.timedelta(1); s=rise(n); st=swe.rise_trans(jd(n,8),swe.SUN,swe.CALC_SET|swe.BIT_DISC_CENTER,(LON,LAT,45),1013.25,20,F)[1][0]
    third=s+(st-s)/3; ds=cross(s,(E+1)*12,False) if ti(s)>E else cross(s,(E+1)*12,True); de=cross(ds+.3,(E+2)*12,True); hv=ds+(de-ds)/4
    a=s; b=third
    if ti(s) in (E+1,): a=max(a,hv); b=min(b,de)
    if b<=a: b=max(third,a+1/1440) if ti(s)==E+1 else third
    return hm(a),hm(b)
if __name__=='__main__':
    y=int(sys.argv[1])
    for f,E,n in ekadasis(D.date(y,1,1),D.date(y,12,31)):
        m,ad=masa(rise(f)); print(f,f.strftime('%a'),'S' if E==10 else 'K',m,'adhika' if ad else '',*parana(f,E),n)
