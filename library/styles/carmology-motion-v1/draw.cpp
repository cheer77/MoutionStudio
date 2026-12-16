#include <cairo.h>
#include <cmath>
#include <fstream>
#include <cstdio>
using namespace std;
cairo_t *c;
int gold=0xD4AF70,cream=0xF4EBDD,lav=0xB7A1D0,plum=0x291C38,ink=0x10142c,wine=0x812F43;
double ease(double t){t=fmin(1,fmax(0,t));return t*t*(3-2*t);}
void col(int h,double a=1){cairo_set_source_rgba(c,(h>>16)/255.,((h>>8)&255)/255.,(h&255)/255.,a);}
void rect(double x,double y,double w,double h){cairo_rectangle(c,x,y,w,h);cairo_fill(c);}
void orb(double x,double y,double r,int h,double alpha=1){
 auto g=cairo_pattern_create_radial(x-.36*r,y-.5*r,0,x,y,r);
 cairo_pattern_add_color_stop_rgba(g,0,1,.94,.8,alpha);
 cairo_pattern_add_color_stop_rgba(g,.45,(h>>16)/255.,((h>>8)&255)/255.,(h&255)/255.,alpha);
 cairo_pattern_add_color_stop_rgba(g,1,.1,.06,.2,alpha);
 cairo_set_source(c,g);cairo_arc(c,x,y,r,0,6.284);cairo_fill(c);cairo_pattern_destroy(g);}
void label(string s,double x,double y,double size,int h,double a=1,int style=0){
 cairo_select_font_face(c,style?"Georgia":"Arial",style==2?CAIRO_FONT_SLANT_ITALIC:CAIRO_FONT_SLANT_NORMAL,style?CAIRO_FONT_WEIGHT_NORMAL:CAIRO_FONT_WEIGHT_BOLD);
 cairo_set_font_size(c,size);cairo_text_extents_t e;cairo_text_extents(c,s.c_str(),&e);
 if(e.width>820){cairo_set_font_size(c,size*820/e.width);cairo_text_extents(c,s.c_str(),&e);}
 col(h,a);cairo_move_to(c,x-e.width/2-e.x_bearing,y);cairo_show_text(c,s.c_str());}
void shade(double y,double end,double a,int h){
 auto g=cairo_pattern_create_linear(0,y,0,end);
 cairo_pattern_add_color_stop_rgba(g,0,.1,.06,.17,0);
 cairo_pattern_add_color_stop_rgba(g,1,(h>>16)/255.,((h>>8)&255)/255.,(h&255)/255.,a);
 cairo_set_source(c,g);rect(0,0,1080,1920);cairo_pattern_destroy(g);}
void panel(int k,double t,string x,string y){
 col(ink);rect(0,0,1080,1152);orb(470,600,940,plum,.33);shade(750,0,1,ink);
 for(int j=0;j<90;j++){col(cream,.25+.2*sin(t+j));cairo_arc(c,(j*379)%1080,550+510*sin(j*77+.055*t),1+j%3,0,6.29);cairo_fill(c);}
 for(int j=0;j<20;j++){col(lav,.16);cairo_set_line_width(c,1.3);cairo_move_to(c,0,560+j*9);cairo_curve_to(c,480,100+180*sin(t*.8+j*.07),540,1100-j*12,1080,410+j*14);cairo_stroke(c);}
 label("0"+to_string(k)+"    /    0"+to_string(3),510,227,32,gold);
 cairo_save(c);cairo_translate(c,510,510);
 for(int j=0;j<3;j++){
 cairo_save(c);cairo_rotate(c,.32*t+j*1.04);cairo_scale(c,1,.55);col(gold,.68);cairo_set_line_width(c,2);cairo_arc(c,0,0,260,0,6.283*ease(t));cairo_stroke(c);cairo_restore(c);}
 if(k==1){
 orb(0,0,115*ease(t*2),wine);
 for(int j=0;j<7;j++){double q=j*.898+t*.6,r=240-110*ease(t-1.6);orb(r*cos(q),r*sin(q)*.8,14+j*3,gold);}
 label("♥",0,28,90,cream,ease(t*2));}
 if(k==2)for(int j=-1;j<=1;j++){
 cairo_save(c);double r=ease(t-.25*(j+1))*(1-.65*ease(t-4));
 cairo_translate(c,j*177*r,280*(1-ease(t*1.6)) +j*j*20+15*sin(t*2+j));cairo_rotate(c,j*r*.26);
 col(cream);rect(-107,-135,214,278);col(j==0?wine:plum);rect(-99,-127,198,229);
 orb(26*j,-43,44,gold);col(lav);cairo_move_to(c,-99,77);cairo_line_to(c,-30,-7);cairo_line_to(c,99,77);cairo_line_to(c,99,102);cairo_line_to(c,-99,102);cairo_fill(c);cairo_restore(c);}
 if(k==3)for(int j=0;j<5;j++){
 double q=fmod(j+t*1.55,5.),a=sin(q*.628);col(plum,a);rect(-176,q*77-192,352,64);col(cream,a);rect(-94,q*77-164,215,5);orb(-140,q*77-160,16,q>2?gold:lav,a);}
 cairo_restore(c);
 for(int j=0;j<2;j++){double z=ease((t-.08-j*.25)/.38);cairo_save(c);cairo_rectangle(c,0,735+j*110,1080,130);cairo_clip(c);label(j?y:x,505,825+j*110+130*(1-z),99,j?gold:cream,1,j?2:1);cairo_restore(c);}
 col(gold);rect(0,1148,1080,4);}
unsigned char in[720*1280*4],out[1080*1920*4];
int main(int argc,char**argv){
 ifstream f("timeline");string brand,year,x,y,s;double L,t,u,r,h;int i,k,b,n=-1;
 f>>brand>>year>>L;
 auto src=cairo_image_surface_create_for_data(in,CAIRO_FORMAT_RGB24,720,1280,2880);
 c=cairo_create(cairo_image_surface_create_for_data(out,CAIRO_FORMAT_RGB24,1080,1920,4320));
 while(f>>i>>t>>k>>u>>r>>x>>y>>h>>b){
 getline(f,s);s.erase(0,1);
 while(n<i){if(fread(in,1,sizeof in,stdin)!=sizeof in)return 2;n++;}
 if(argc>1&&int(round(t*30))%30!=12)continue;
 cairo_surface_mark_dirty(src);
 double a=ease(fmin(u,r)/.53),z=1+(1-a)*(.04+.09*(b%2)+.036*sin(t*1.4)),end=ease((t-L+2.35)/.7);
 cairo_save(c);cairo_translate(c,540,788+749*a);cairo_scale(c,1.5*z,1.5*z);cairo_set_source_surface(c,src,-360,-525);cairo_pattern_set_extend(cairo_get_source(c),CAIRO_EXTEND_PAD);cairo_paint(c);cairo_restore(c);
 shade(1060,1530,.82*(1-a),plum);shade(640,0,.57*(1-a),ink);
 if(k){cairo_save(c);cairo_translate(c,0,1152*(a-1));cairo_rectangle(c,0,0,1080,1152);cairo_clip(c);panel(k,u,x,y);cairo_restore(c);}
 if(t<3){double w=ease((3-t)*2);shade(650,0,w,ink);label(year,505,333+72*(1-ease(t*2.7)),221,cream,w,1);col(gold,w);rect(505-333*ease(t),372,666*ease(t),3);}
 if(end){shade(710,0,end,plum);label(brand,500,362+45*(1-end),123,cream,end,1);orb(500,429,13,gold,end);}
 double cy=1410-341*a+18*(1-ease(h*6));
 double opacity=1-ease(min(a,1-a)*3); cy=(a>.5?1075:1410)+16*(1-ease(h*6));
 label(s,490,cy+4,65,ink,.88*opacity);label(s,490,cy,65,cream,opacity);
 auto pos=s.rfind(' ');string word=s.substr(pos+1);
 cairo_text_extents_t e,w;cairo_text_extents(c,s.c_str(),&e);cairo_text_extents(c,word.c_str(),&w);
 label(word,490+e.width/2-w.width/2,cy,65,b%2?0xe1cafa:0xffd68c,opacity*ease(h*4));double len=w.width*ease(h*3);col(b%2?lav:gold,opacity);rect(490+e.width/2-w.width,cy+21,len,5);
 fwrite(out,1,sizeof out,stdout);
 }}
