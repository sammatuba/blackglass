#!/usr/bin/env python3
"""Cuts the takes in craft/night-voices into the lines the short stories play (public/sound).
Usage: python3 scripts/cut-night-voices.py
One gain per take, so a voice keeps its own louds and quiets. Times are where the words
start and end; directions a take read out loud fall outside them."""
import re, subprocess, pathlib
from concurrent.futures import ThreadPoolExecutor
root=pathlib.Path(__file__).resolve().parent.parent
src, out = root/'craft/night-voices', root/'public/sound'
PHONE='highpass=f=220,lowpass=f=4200,'
# Across a tiled room, from where they're standing: -1 is the far left, 1 the far right.
def across(where,near=False):
    l,r=min(1,1-where),min(1,1+where)
    return ('' if near else 'highpass=f=170,lowpass=f=5200,')+f"aecho=0.9:{.35 if near else .55}:31|67|113:{'0.10|0.05|0.02' if near else '0.26|0.17|0.09'},pan=stereo|c0={l:.2f}*c0|c1={r:.2f}*c0,"
takes={
 'lola-1':('siyete/l-',PHONE,{'hello':(0.02,1.43),'ulan':(2.82,6.25),'undas':(7.45,12.44),'kailan':(13.61,14.69),'sige':(15.77,18.40)}),
 'lola-2':('siyete/l-',PHONE,{'tv':(0.02,2.76),'aso':(4.41,9.76),'ewan':(11.02,12.44),'tawa':(13.38,15.07),'kuryente':(16.25,20.88)}),
 'lola-3':('siyete/l-',PHONE,{'late':(0.02,1.44),'gutom':(2.53,7.32),'sandali':(8.46,9.67),'wagbaba':(10.92,13.19),'nandyan':(14.27,15.28)}),
 'lola-4':('siyete/l-',PHONE,{'bday':(0.02,5.14),'insan1':(6.45,10.79),'insan2':(11.93,17.12),'malay':(18.06,19.94),'maanghang':(20.85,23.28)}),
 'lola-5':('siyete/l-',PHONE,{'dose':(0.02,2.91),'ticket':(4.48,8.55),'gamot':(10.13,12.34),'lata':(13.68,16.87),'insan3':(18.16,21.09),'boses':(22.49,27.10),'agahan':(28.49,32.40)}),
 # In her house, and the last word of it down the line.
 'lola-6':('siyete/l-','',{'dumating':(0.02,1.76),'upo':(2.93,7.45),'walapa':(8.53,9.92),'ayan':(11.06,12.20),'mauna':(13.40,15.57),'hello2':(16.72,17.44)}),
 # These takes say some lines twice, so their own word times are wrong. These were found by ear-check (a transcript).
 'dodong-1':('siyete/d-',PHONE,{'la':(5.88,6.95),'salamat':(12.04,12.80),'matagal':(14.35,15.78),'leave':(26.76,27.64),'buntot':(33.73,34.58),'akin':(40.74,41.90),'duty':(50.60,51.70),'sorry':(53.09,53.88),'kain':(55.97,58.00)}),
 'dodong-2':('siyete/d-',PHONE,{'bukas':(.17,2.05),'dito':(3.21,4.17),'thanks':(5.29,7.93),'insan':(8.48,10.57),'pasalamat':(11.11,14.37),'hayaan':(14.87,16.29),'gusto':(16.80,18.61),'huwag':(19.10,21.57),'sige':(22.07,24.05),'padala':(24.62,27.17),'ac':(27.70,29.33),'gumaling':(29.84,31.17),'opo2':(31.60,32.32)}),
 'dodong-3':('siyete/d-',PHONE,{'dodong':(.21,1.90),'tao':(2.94,3.89),'buti':(10.44,11.19),'akona':(15.31,15.86),'kapos':(19.64,20.68)}),
 'dodong-old':('siyete/o-','',{'1':(.09,3.42),'2':(5.30,9.33),'3':(10.81,13.12)}),
 # The bank. Whoever isn't at your window is heard and not seen.
 'bank-guard':('counter/',across(.6),{'guard-asul':(.02,3.25),'guard-tulo':(4.80,7.28)}),
 'bank-jun':('counter/',across(-.7),{'jun':(1.66,3.26)}),
 'bank-window-2':('counter/',across(-.45,True),{'barya':(.22,1.62),'balance':(3.88,6.16)}),
 'bank-queue':('counter/',across(.1),{'matagal':(.02,1.76),'kanina':(2.95,4.28),'ano':(5.37,6.22)}),
 'bank-dennis':('counter/',across(0,True),{'dennis-sir':(.02,2.12),'dennis-sorry':(3.70,7.20)}),
 'bank-norma':('counter/',across(0,True),{'meron':(.26,1.14)}),
 'tess':('mahal/','',{'tess':(5.85,18.30)}),
}
# Said too softly in the take, and they're meant to be heard.
LIFT={'siyete/l-walapa':6,'siyete/l-nandyan':5,'siyete/l-boses':5,'siyete/l-kailan':4,'siyete/l-tawa':3,'counter/ano':13,'counter/balance':3,'counter/dennis-sorry':3}
def run(*a): return subprocess.run(a,capture_output=True,text=True,check=True).stderr
def loud(f,a,b):
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',run('ffmpeg','-hide_banner','-nostats','-ss',str(a),'-t',str(b-a),'-i',str(f),'-af','ebur128','-f','null','-'))[-1])
jobs=[]
for name,(to,tone,lines) in takes.items():
    f=src/(name+'.mp3'); span=[min(a for a,_ in lines.values()),max(b for _,b in lines.values())]
    gain=-19-loud(f,*span)
    for n,(a,b) in lines.items():
        a=max(0,a-.05); d=b-a+(.34 if to=='counter/' else .08); o=out/(to+n+'.mp3'); o.parent.mkdir(parents=True,exist_ok=True)
        up=gain+(4 if to=='counter/' else 0)+LIFT.get(to+n,0)
        jobs.append(['ffmpeg','-v','error','-y','-ss',f'{a:.3f}','-t',f'{d:.3f}','-i',str(f),*([] if 'pan=' in tone else ['-ac','1']),'-ar','44100','-af',f'{tone}volume={up:.2f}dB,alimiter=limit=0.84:level=false,afade=t=in:d=0.02,afade=t=out:st={d-.07:.3f}:d=0.07','-b:a','64k',str(o)])
jobs.append(['ffmpeg','-v','error','-y','-t','6','-i',str(out/'supper.mp3'),'-af',PHONE+'afade=t=in:d=0.2,afade=t=out:st=5:d=1','-ac','1','-b:a','64k',str(out/'siyete/l-kutsara.mp3')])
with ThreadPoolExecutor(8) as p: list(p.map(lambda j:run(*j),jobs))
print(len(jobs),'lines')
