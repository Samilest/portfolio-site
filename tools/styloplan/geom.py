# Measures the walls, windows and doors in assets/js/styloplan.js. Needs the three full-size
# pictures of the plan (kept in the StyloPlan project) at the path in S; prints what no wall or opening covers.
# Walls of The Star, read from the dark render (its walls are the only thick light shapes). Units: image width = 1.
import json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
S='../sp/hero-star-'
im=np.asarray(Image.open(S+'after.jpg').convert('L')).astype(int); H,W=im.shape
m=(im>185); m[:245]=0; m[1660:]=0; m[1480:,950:1105]=0
def er(a,n,ax):  # erosion of length n along axis
    c=np.cumsum(np.insert(a.astype(int),0,0,axis=ax),axis=ax)
    d=np.take(c,range(n,c.shape[ax]),axis=ax)-np.take(c,range(0,c.shape[ax]-n),axis=ax)
    return d==n
def op(a,h,w):
    e=er(er(a,h,0),w,1); o=np.zeros_like(a,int)
    ys,xs=np.nonzero(e)
    d=np.zeros((H+1,W+1),int)
    np.add.at(d,(ys,xs),1);np.add.at(d,(ys+h,xs),-1);np.add.at(d,(ys,xs+w),-1);np.add.at(d,(ys+h,xs+w),1)
    return d.cumsum(0).cumsum(1)[:H,:W]>0
def boxes(a):
    seen=np.zeros_like(a); out=[]
    ys,xs=np.nonzero(a)
    for y,x in zip(ys,xs):
        if seen[y,x]: continue
        st=[(y,x)];seen[y,x]=1;x0=x1=x;y0=y1=y;n=0
        while st:
            p,q=st.pop();n+=1;x0=min(x0,q);x1=max(x1,q);y0=min(y0,p);y1=max(y1,p)
            for r,s in((p+1,q),(p-1,q),(p,q+1),(p,q-1)):
                if 0<=r<H and 0<=s<W and a[r,s] and not seen[r,s]: seen[r,s]=1;st.append((r,s))
        out.append((x0,y0,x1+1,y1+1,n/((x1+1-x0)*(y1+1-y0))))
    return out
R=[]
for a in (op(m,8,26),op(m,26,8),op(m,8,13)):
    for b in boxes(a):
        w,h=b[2]-b[0],b[3]-b[1]
        if min(w,h)<=34: R.append(b)
        else: print('skip',b)
# drop boxes inside another
R=[b for i,b in enumerate(R) if not any(j!=i and c[0]<=b[0]+1 and c[1]<=b[1]+1 and c[2]>=b[2]-1 and c[3]>=b[3]-1 and (j<i or (c[2]-c[0])*(c[3]-c[1])>(b[2]-b[0])*(b[3]-b[1])) for j,c in enumerate(R))]
R+=[(524,1256,582,1267,1),(2346,812,2360,832,1),(2388,836,2402,850,1)]
k=2732/2212
# Openings, read from the architect's sheet at full size. kind 0 window, 1 sliding door, 2 garage door, 3 front door (header only).
# Last value: where the sheet draws a mullion between two sashes.
win=[(227,208,429,220,0,[293.4,363.7]),(542,208,642,220,0,[]),(847,208,911,220,0,[]),(925,208,1058,220,0,[]),(1072,208,1137,220,0,[]),(1606,208,1693,220,0,[]),
(1294,208,1422,220,1,[]),(1864,208,1991,220,1,[]),(126,793,138,860,0,[]),(2071,287,2083,390,0,[]),(2071,731,2083,784,0,[]),(749,706,761,778,0,[]),
(201,1229,347,1241,0,[274.5]),(542,1303,688,1315,0,[616.7]),(979,1069,1055,1081,0,[]),(1144,1069,1268,1081,0,[]),(1361,1069,1431,1081,0,[]),(778,870,888,881,0,[834]),
(1548,1229,1755,1241,2,[]),(1817,1229,2024,1241,2,[]),(798,1069,868,1081,3,[])]
# The sheet hatches this stretch of the porch front as wall; the render smudged it into lines.
R.append((1055*k,1069*k,1144*k,1081*k,1))
# Each opening ends exactly where its wall ends: snap both ends (and the band) to the measured walls.
W0=[b[:4] for b in R]; out=[]
for o in win:
    x0,y0,x1,y1=[v*k for v in o[:4]]; hz=x1-x0>y1-y0
    if hz:
        L=[b for b in W0 if b[1]<(y0+y1)/2<b[3]]; l=min(L,key=lambda b:abs(b[2]-x0)); r=min(L,key=lambda b:abs(b[0]-x1)); print(o[:4],'ends moved',round((l[2]-x0)/k,1),round((r[0]-x1)/k,1)); x0,x1=l[2],r[0]; y0,y1=l[1],l[3]
    else:
        L=[b for b in W0 if b[0]<(x0+x1)/2<b[2]]; l=min(L,key=lambda b:abs(b[3]-y0)); r=min(L,key=lambda b:abs(b[1]-y1)); print(o[:4],'ends moved',round((l[3]-y0)/k,1),round((r[1]-y1)/k,1)); y0,y1=l[3],r[1]; x0,x1=l[0],l[2]
    out.append((x0,y0,x1,y1,o[4],[m*k for m in o[5]]))
# Hinged doors stand open where the sheet draws them.
leaf=[(501,509,505,566),(593,509,597,558),(526,692,579,696),(350,865,407,869),(350,899,407,903),(488,975,492,1031),(1883,541,1887,587),(1908,656,1964,660),(1940,685,1991,689),(1802,743,1806,802),(798,1002,802,1069)]
f=lambda v:round(v/2732,4)
json.dump({'walls':[[f(v) for v in b[:4]] for b in R],'open':[[f(v) for v in b[:4]]+[b[4],[f(m) for m in b[5]]] for b in out],'leaf':[[f(v*k) for v in b] for b in leaf]},open('geom.json','w'))
print(len(R),'walls; low fill:',[b for b in R if b[4]<.85])
chk=Image.open(S+'after.jpg').convert('RGB');d=ImageDraw.Draw(chk)
for b in R:d.rectangle(b[:4],outline=(255,40,40),width=3)
for b in out:d.rectangle(b[:4],outline=(60,200,255),width=3)
for b in leaf:d.rectangle([v*k for v in b],outline=(255,210,0),width=3)
chk.resize((1366,1024)).crop((40,100,1330,880)).save('geom.jpg')

# Proof the list is complete: walk every wall line and list each gap no wall and no opening covers.
def cover(h):
    lines=[]
    for b in R:
        w,t=b[2]-b[0],b[3]-b[1]
        if (w>t)==h and max(w,t)>40: lines.append(b)
    seen=set()
    for b in lines:
        c=(b[1]+b[3])/2 if h else (b[0]+b[2])/2; key=round(c/8)
        if key in seen or key-1 in seen: continue
        seen.add(key); i,j=(0,2) if h else (1,3); p,q=(1,3) if h else (0,2)
        spans=sorted((r[i],r[j],0) for r in list(R)+out if r[p]<c<r[q]); e=spans[0][1]
        for s0,s1,_ in spans[1:]:
            if s0>e+6 and s0-e<330*k*.9: print('gap','y' if h else 'x',round(c/k),':',round(e/k),'-',round(s0/k))
            e=max(e,s1)
cover(True);cover(False)
