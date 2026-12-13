"""Stabilize the owner-supplied physical LCD recording. Requires local FFmpeg and Pillow."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageChops,ImageStat
import subprocess,json,tempfile
source=Path('gallary/VID-20261002-WA0008.mp4')
out=Path('public/prototype/brain/esp');out.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory(prefix='cat-lcd-') as work:
 d=Path(work)
 subprocess.run(['ffmpeg','-y','-ss','0.15','-t','2.8','-i',str(source),'-vf','fps=24,crop=700:650:100:800,scale=560:520','-an',str(d/'source-%03d.png'),'-loglevel','error'],check=True)
 frames=[];bounds=[]
 for file in sorted(d.glob('source-*.png')):
  im=Image.open(file).convert('RGB');px=im.load();coords=[]
  for y in range(110,490):
   for x in range(45,525):
    r,g,b=px[x,y]
    if g>145 and r<185 and b<160 and g>r*1.43 and g>b*1.5:coords.append((x,y))
  if len(coords)<10000:raise RuntimeError('LCD green field not found in '+file.name)
  x0=min(v[0] for v in coords)+2;x1=max(v[0] for v in coords)-2;y0=min(v[1] for v in coords)+2;y1=max(v[1] for v in coords)-2
  bounds.append([x0,y0,x1,y1]);crop=im.crop((x0,y0,x1,y1)).resize((256,256),Image.Resampling.LANCZOS)
  # Exclude the surrounding bezel. Corners are harmless green outside the circular mesh.
  mask=Image.new('L',(256,256),0);ImageDraw.Draw(mask).ellipse((0,0,255,255),fill=255)
  green=Image.new('RGB',(256,256),(103,247,0));green.paste(crop,(0,0),mask);frames.append(green)
 best=None
 for i in range(min(15,len(frames))):
  for j in range(i+22,min(i+55,len(frames))):
   diff=ImageChops.difference(frames[i].crop((65,40,205,211)),frames[j].crop((65,40,205,211)))
   score=sum(ImageStat.Stat(diff).mean)
   if best is None or score<best[0]:best=(score,i,j)
 score,start,end=best;loop=frames[start:end]
 for i in range(3):loop[-3+i]=Image.blend(loop[-3+i],loop[0],(i+1)/3)
 for i,im in enumerate(loop):im.save(d/f'loop-{i:03d}.png')
 loop[0].save(out/'cat-poster.webp',quality=94)
 subprocess.run(['ffmpeg','-y','-framerate','24','-i',str(d/'loop-%03d.png'),'-an','-c:v','libvpx-vp9','-b:v','0','-crf','30','-pix_fmt','yuv420p','-map_metadata','-1',str(out/'cat-loop.webm'),'-loglevel','error'],check=True)
 subprocess.run(['ffmpeg','-y','-framerate','24','-i',str(d/'loop-%03d.png'),'-an','-c:v','libopenh264','-b:v','300k','-pix_fmt','yuv420p','-movflags','+faststart','-map_metadata','-1',str(out/'cat-loop.mp4'),'-loglevel','error'],check=True)
 meta={'source':str(source),'source_interval_seconds':[.15,2.95],'fps':24,'size':[256,256],'loop_frames':len(loop),'selected_frames':[start,end],'duration_seconds':len(loop)/24,'matching_score':score,'crop_bounds_in_560x520_roi':bounds,'method':'Per-frame green-field ellipse bounds, affine normalization, circular mask, three-frame seam blend. Original embedded credit retained. Audio removed. Rights unresolved.'}
 Path('assets/brain/cat/extraction.json').write_text(json.dumps(meta,indent=2))
 for n in [0,len(loop)//3,2*len(loop)//3]:loop[n].save(Path('assets/brain/cat')/f'frame-{n}.png')
 print(json.dumps({k:meta[k] for k in ['fps','loop_frames','selected_frames','duration_seconds','matching_score']}))
