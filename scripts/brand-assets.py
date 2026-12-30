"""Cuts brand assets from Monica's own App Store screenshots (id 6446216360).
Third-party network/biller names are masked: contest rules say not to show other companies. usage: brand-assets.py <dir with s5.png>"""
import sys; from PIL import Image, ImageDraw
src=Image.open(sys.argv[1]+'/s5.png').convert('RGB'); out='public/brand/'; ox=114; W=976; H=2014; top=1028
im=src.copy(); d=ImageDraw.Draw(im)
half=lambda x0,y0,x1,y1:(int((x0-603)*2),int(900+y0*2),int((x1-603)*2),int(900+y1*2))
tiles={'airtime':(684,172,898,332.5),'data':(911,172,1125,332.5),'tv':(684,348,898,508),'electricity':(911,348,1125,508)}
for n,b in tiles.items():
    x0,y0,x1,y1=half(*b); bg=im.getpixel((x0+60,y1-100)); d.rectangle((x0+30,y0+232,x0+396,y0+286),fill=bg)
    t=im.crop((x0,y0,x1,y1)); m=Image.new('L',t.size,0); ImageDraw.Draw(m).rounded_rectangle((1,1,t.width-2,t.height-2),58,fill=255); t.putalpha(m); t.save(out+n+'.png')
scr=Image.new('RGB',(W,H),(0,153,42)); ui=im.crop((ox,top,ox+W,top+905)); m=Image.new('L',ui.size,255); p=m.load()
scr.paste((255,255,255),(0,0,W,1700)); scr.paste(ui,(0,60))
g=Image.new('L',(1,H),0)
for y in range(H): g.putpixel((0,y),int(255*(lambda u:u*u*(3-2*u))(min(1,max(0,(y-960)/420)))))
scr=Image.composite(Image.new('RGB',(W,H),(0,140,38)),scr if True else scr,g.resize((W,H))); scr.save(out+'screen.png')
print([ (k,Image.open(sys.argv[1]+f).convert('RGB').getpixel(q)) for k,f,q in (('green','/icon.png',(100,100)),('lime','/icon.png',(805,640)),('mint','/s9.png',(40,410)),('ink','/s3.png',(600,40)))])
