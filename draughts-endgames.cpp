// Solves every position with up to four pieces under the Polish 8x8 rules used in games/15.js:
// flying kings, the largest capture is obligatory, a man is crowned only when its move ends on the last row.
// Output: two bits per position, 0 draw, 1 win, 2 loss for the side to move (always seen as moving up),
// followed by the distance to the win for three kings against one.
// g++ -O2 -std=c++17 -pthread draughts-endgames.cpp -o endgames && ./endgames draughts-endgames.bin
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <thread>
#include <vector>
#include <algorithm>
using namespace std;
typedef unsigned char u8;
int rays[32][4][8],len_[32][4];
const int C2=60*59/2,C3=60*59*58/6;
// Classes by number of own and enemy pieces, in file order.
const int CL[6][2]={{1,1},{2,1},{1,2},{3,1},{1,3},{2,2}};
int count_(int k){return k==1?60:k==2?C2:C3;}
size_t base_[4][4],total;
struct Pos{int n[2];int p[2][4];}; // codes 0-27 men (square-4), 28-59 kings, each side seen from its own direction
int pack(const int*p,int n){int a=p[0];if(n==1)return a;int b=p[1];if(a>b)swap(a,b);if(n==2)return b*(b-1)/2+a;int c=p[2];if(b>c)swap(b,c);if(a>b)swap(a,b);return c*(c-1)*(c-2)/6+b*(b-1)/2+a;}
void unpack(int i,int n,int*p){if(n==1){p[0]=i;return;}if(n==2){int b=1;while(b*(b+1)/2<=i)b++;p[1]=b;p[0]=i-b*(b-1)/2;return;}int c=2;while((c+1)*c*(c-1)/6<=i)c++;p[2]=c;unpack(i-c*(c-1)*(c-2)/6,2,p);}
size_t indexOf(const Pos&q){return base_[q.n[0]][q.n[1]]+(size_t)pack(q.p[0],q.n[0])*count_(q.n[1])+pack(q.p[1],q.n[1]);}
inline int sq(int code){return code<28?code+4:code-28;}
struct Board{int a[32];};
bool toBoard(const Pos&q,Board&b){memset(&b,0,sizeof b);for(int s=0;s<2;s++)for(int i=0;i<q.n[s];i++){int c=q.p[s][i],k=c>=28?2:1,at=s?31-sq(c):sq(c);if(b.a[at])return false;b.a[at]=s?-k:k;}return true;}
// The board after a move, seen by the opponent.
Pos flipped(const Board&b){Pos q;q.n[0]=q.n[1]=0;for(int i=0;i<32;i++){int v=b.a[i];if(!v)continue;int s=v>0,at=s?i:31-i,k=abs(v);q.p[s][q.n[s]++]=k==2?28+at:at-4;}return q;}
struct Gen{Board b;vector<Board> out;int most;
 void follow(int at,bool king,int caught,unsigned mask,int v){bool found=false;
  for(int d=0;d<4;d++){int*r=rays[at][d],n=len_[at][d],k=0;if(king)while(k<n&&!b.a[r[k]])k++;
   if(k+1>=n||b.a[r[k]]>=0||mask>>r[k]&1)continue;int victim=r[k];
   for(k++;k<n&&!b.a[r[k]];k++){found=true;follow(r[k],king,caught+1,mask|1u<<victim,v);if(!king)break;}}
  if(!found&&caught){if(caught<most)return;if(caught>most){most=caught;out.clear();}Board t=b;for(int i=0;i<32;i++)if(mask>>i&1)t.a[i]=0;t.a[at]=v==1&&at<4?2:v;out.push_back(t);}}
 void run(const Board&x){b=x;out.clear();most=0;for(int i=0;i<32;i++){int v=b.a[i];if(v<=0)continue;b.a[i]=0;follow(i,v==2,0,0,v);b.a[i]=v;}
  if(out.size())return;
  for(int i=0;i<32;i++){int v=b.a[i];if(v<=0)continue;for(int d=0;d<4;d++){if(v==1&&d>1)continue;for(int k=0;k<len_[i][d]&&!b.a[rays[i][d][k]];k++){int t=rays[i][d][k];Board n=b;n.a[i]=0;n.a[t]=v==1&&t<4?2:v;out.push_back(n);if(v==1)break;}}}}
};
int main(int c,char**v){
 for(int i=0;i<32;i++){int y=i/4,x=i%4*2+(y%2?0:1),D[4][2]={{-1,-1},{1,-1},{-1,1},{1,1}};for(int d=0;d<4;d++){int X=x+D[d][0],Y=y+D[d][1],n=0;while(X>=0&&Y>=0&&X<8&&Y<8){rays[i][d][n++]=Y*4+X/2;X+=D[d][0];Y+=D[d][1];}len_[i][d]=n;}}
 for(auto&q:CL){base_[q[0]][q[1]]=total;total+=(size_t)count_(q[0])*count_(q[1]);}
 // 0 unknown, 255 impossible, otherwise 1 + plies to the end; odd plies win, even plies lose.
 vector<u8> now(total,0),next;int T=max(1u,thread::hardware_concurrency());
 auto each=[&](auto fn){vector<thread> w;for(int t=0;t<T;t++)w.emplace_back([&,t]{Gen g;for(auto&q:CL){int m=count_(q[0]),n=count_(q[1]);for(int i=t;i<m;i+=T){Pos p;p.n[0]=q[0];p.n[1]=q[1];unpack(i,q[0],p.p[0]);for(int j=0;j<n;j++){size_t at=base_[q[0]][q[1]]+(size_t)i*n+j;if(now[at])continue;unpack(j,q[1],p.p[1]);fn(g,p,at);}}}});for(auto&x:w)x.join();};
 each([&](Gen&,Pos&p,size_t at){Board b;if(!toBoard(p,b))now[at]=255;});
 for(int ply=0,idle=0;idle<4&&ply<250;ply++){next=now;vector<size_t> found(1);
  each([&](Gen&g,Pos&p,size_t at){Board b;toBoard(p,b);g.run(b);bool lost=true,win=false;
   for(auto&t:g.out){Pos q=flipped(t);if(!q.n[0]){if(ply==1)win=true;lost=false;continue;}int r=now[indexOf(q)];if(!r||r%2==1&&r!=255)lost=lost&&false;if(r&&r%2==1&&r==ply)win=true;if(r&&r%2==0)continue;}
   if(ply%2?win:lost)next[at]=ply+1;});
  size_t n=0;for(size_t i=0;i<total;i++)n+=now[i]!=next[i];now=next;idle=n?0:idle+1;if(n)fprintf(stderr,"ply %d: %zu\n",ply,n);}
 for(auto&q:CL){size_t a=base_[q[0]][q[1]],n=(size_t)count_(q[0])*count_(q[1]),k[4]={0};for(size_t i=a;i<a+n;i++)k[now[i]==255?3:!now[i]?0:now[i]%2?2:1]++;fprintf(stderr,"%d v %d: draw %zu win %zu loss %zu\n",q[0],q[1],k[0],k[1],k[2]);}
 vector<u8> file((total+3)/4,0);int before=0;
 for(size_t i=0;i<total;i++){int s=now[i]==255?before:!now[i]?0:now[i]%2?2:1;before=s;file[i/4]|=s<<i%4*2;}
 // Three kings against one, stronger side to move: half of the moves left to the win, four bits each (0 when drawn).
 vector<u8> way(4960*32/2,0);size_t slot=0;
 for(int c=2;c<32;c++)for(int b=1;b<c;b++)for(int a=0;a<b;a++)for(int e=0;e<32;e++,slot++){int three[3]={28+a,28+b,28+c};int d=now[base_[3][1]+(size_t)pack(three,3)*60+28+e];if(d!=255)way[slot/2]|=d/2<<slot%2*4;}
 file.insert(file.end(),way.begin(),way.end());
 FILE*f=fopen(v[1],"wb");fwrite(file.data(),1,file.size(),f);fclose(f);
 if(c>2){f=fopen(v[2],"wb");fwrite(now.data(),1,now.size(),f);fclose(f);}
 fprintf(stderr,"%zu positions, %zu bytes\n",total,file.size());
}
