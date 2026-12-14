import random as R,json,itertools
R.seed(17)
def moves(b):
 used={(x+i*(1-v),y+i*v) for x,y,v,l in b for i in range(l)}
 for j,(x,y,v,l) in enumerate(b):
  for d in (-1,1):
   for k in range(1,6):
    a=x+(1-v)*(d*k+(l-1 if d>0 else 0));c=y+v*(d*k+(l-1 if d>0 else 0))
    if not(0<=a<6 and 0<=c<6) or (a,c) in used:break
    yield b[:j]+((x+(1-v)*k*d,y+v*k*d,v,l),)+b[j+1:]
def puzzle():
 b=[(4,2,0,2)];used={(4,2),(5,2)}
 for _ in range(75):
  x,y,v,l=R.randrange(6),R.randrange(6),R.randrange(2),R.choice([2,2,3])
  p={(x+i*(1-v),y+i*v) for i in range(l)}
  if not p&used and max(map(max,p))<6 and (v or y!=2):b.append((x,y,v,l));used.update(p)
 b=tuple(b);q=[b];seen={b}
 for t in q:
  for a in moves(t):
   if a not in seen:seen.add(a);q.append(a)
  if len(q)>2200:return
 q=[t for t in seen if t[0][0]==4];dist=dict.fromkeys(q,0)
 for t in q:
  for a in moves(t):
   if a not in dist:dist[a]=dist[t]+1;q.append(a)
 return dist[q[-1]],q[-1]
p=[]
while len(p)<420:
 a=puzzle()
 if a and a[0]>=4:p.append(a)
p.sort()
p=[p[i] for i in list(range(100,200,10))+list(range(290,380,9))+list(range(400,420,2))]
print([i for i,b in p],flush=True)
def runs(row):return tuple(len(i) for i in ''.join(map(str,row)).split('0') if i)
def pic(n):
 options={}
 for row in itertools.product(range(2),repeat=n):options.setdefault(runs(row),[]).append(row)
 while True:
  grid=[R.choices([0,1],k=n) for _ in range(n)]
  rows=[options[runs(r)] for r in grid];cols=[options[runs(c)] for c in zip(*grid)]
  for _ in range(n*2):
   for u,v in [(rows,cols),(cols,rows)]:
    masks=[{j for j in range(n) if len(set(r[j] for r in s))==1} for s in u]
    for j in range(n):v[j]=[r for r in v[j] if all(r[i]==u[i][0][j] for i in range(n) if j in masks[i])]
   if sum(map(len,rows))==n:return sum(grid,[])
def sudoku(k):
 def shuffle(x):return R.sample(list(x),len(x))
 def order():return [a*3+b for a in shuffle(range(3)) for b in shuffle(range(3))]
 nums=shuffle(range(1,10));cols=order();s=[nums[(r*3+r//3+c)%9] for r in order() for c in cols];g=s[:]
 peers=[[j for j in range(81) if i//9==j//9 or i%9==j%9 or (i//27,i%9//3)==(j//27,j%9//3)] for i in range(81)]
 for i in shuffle(range(81)):
  g[i]=0;h=g[:]
  while True:
   before=h.count(0)
   for j in range(81):
    if not h[j] and len({h[a] for a in peers[j]})==9:h[j]=s[j]
   if before==h.count(0):break
  if before:g[i]=s[i]
  if g.count(0)>=k:break
 return [s,g]
open('levels.js','w').write('var crates='+json.dumps([b for d,b in p])+',pics='+json.dumps([pic(n) for n in (6,8,11) for _ in range(10)])+',sud='+json.dumps([sudoku(k+i//3) for k in (35,46,53,18) for i in range(10)])+';')
