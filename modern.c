typedef void *O;
typedef unsigned long U;
#ifdef __aarch64__
typedef double F;
#else
typedef float F;
#endif
typedef struct {F x,y,w,h;} Rect;
struct Imports {
 O (*cls)(const char*);
 O (*sel)(const char*);
 O (*msg)(O,O);
 O (*allocate)(O,const char*,U);
 int (*method)(O,O,O,const char*);
 void (*reg)(O);
 int (*run)(int,char**,O,O);
 int (*name)(char*);
#ifndef __aarch64__
 Rect (*stret)(O,O);
#endif
 O window;
};
extern struct Imports api __attribute__((visibility("hidden")));
#define C(x) api.cls(x)
#define S(x) api.sel(x)
#define M(x,y) api.msg(x,S(y))
#define A(x,y,z) ((O(*)(O,O,O))api.msg)(x,S(y),(O)(z))
#define B(x,y,z,w) ((O(*)(O,O,O,O))api.msg)(x,S(y),(O)(z),(O)(w))
static O str(const char*s){return A(C("NSString"),"stringWithUTF8String:",s);}
static O getWindow(O self,O cmd){return api.window;}
static void setWindow(O self,O cmd,O w){api.window=w;}
// Messages from the page: 1 a light tap, 2 success, 3 failure. iPads and old iPhones ignore them.
static void message(O self,O cmd,O center,O note){
 int kind=((int(*)(O,O))api.msg)(M(note,"body"),S("intValue"));
 if(kind==1)M(M(((O(*)(O,O,long))api.msg)(M(C("UIImpactFeedbackGenerator"),"alloc"),S("initWithStyle:"),0),"autorelease"),"impactOccurred");
 if(kind==2||kind==3)A(M(M(C("UINotificationFeedbackGenerator"),"new"),"autorelease"),"notificationOccurred:",(long)(kind==2?0:2));
}
static int launch(O self,O cmd,O app,O options){
 O screen=M(C("UIScreen"),"mainScreen");
#ifdef __aarch64__
 Rect r=((Rect(*)(O,O))api.msg)(screen,S("bounds"));
#else
 Rect r=api.stret(screen,S("bounds"));
#endif
 O win=((O(*)(O,O,Rect))api.msg)(M(C("UIWindow"),"alloc"),S("initWithFrame:"),r);
 api.window=win;
 O vc=M(C("UIViewController"),"new");
 O cfg=M(C("WKWebViewConfiguration"),"new");
 // The model, for example iPhone9,1, decides which 3D games are offered.
 static char about[1280] __attribute__((section(".about")));
 about[1024]=0;
 api.name(about);
 O code=A(A(str("window.orbitaDevice='"),"stringByAppendingString:",str(about+1024)),"stringByAppendingString:",str("'"));
 O script=((O(*)(O,O,O,long,long))api.msg)(M(C("WKUserScript"),"alloc"),S("initWithSource:injectionTime:forMainFrameOnly:"),code,0,1);
 A(M(cfg,"userContentController"),"addUserScript:",script);
 B(M(cfg,"userContentController"),"addScriptMessageHandler:name:",self,str("haptic"));
 O web=((O(*)(O,O,Rect,O))api.msg)(M(C("WKWebView"),"alloc"),S("initWithFrame:configuration:"),r,cfg);
 A(vc,"setView:",web);
 A(win,"setRootViewController:",vc);
 M(win,"makeKeyAndVisible");
 O url=B(M(C("NSBundle"),"mainBundle"),"URLForResource:withExtension:",str("index"),str("html"));
 B(web,"loadFileURL:allowingReadAccessToURL:",url,M(url,"URLByDeletingLastPathComponent"));
 return 1;
}
__attribute__((section(".entry"))) int entry(int argc,char **argv){
 M(C("NSAutoreleasePool"),"new");
 O d=api.allocate(C("UIResponder"),"OrbtDelegate",0);
 api.method(d,S("application:didFinishLaunchingWithOptions:"),launch,"c@:@@");
 api.method(d,S("window"),getWindow,"@@:");
 api.method(d,S("setWindow:"),setWindow,"v@:@");
 api.method(d,S("userContentController:didReceiveScriptMessage:"),message,"v@:@@");
 api.reg(d);
 return api.run(argc,argv,0,str("OrbtDelegate"));
}
