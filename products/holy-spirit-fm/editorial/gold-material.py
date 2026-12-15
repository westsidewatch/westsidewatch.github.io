"""GC-MATERIAL-R03: source-derived, non-periodic exhibition material fields.
No mirrored tiles, recognizable motifs, generated artwork, or artwork edits.
"""
from pathlib import Path
from PIL import Image, ImageFilter
import hashlib, json, sys
import numpy as np

root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist')
dest=root/'editorial/materials'
dest.mkdir(parents=True,exist_ok=True)
W,H=1536,2048

def field(name,relative,box,expected_size,seed,base_mix,ink,contrast):
    source=root/relative
    original=source.read_bytes()
    im=Image.open(source).convert('RGB')
    assert im.size==expected_size,(name,im.size)
    patch=im.crop(box)
    a=np.asarray(patch,dtype=np.float32)
    if name=='gold-cloud-foil':
        r,g,b=a.transpose(2,0,1)
        assert ((r>135)&(g>80)&(r>g)&(g>b)&(r-b>45)).mean()>.985
    elif name=='banlan-red-paper':
        assert ((a[:,:,0]>a[:,:,1]+35)&(a[:,:,0]>a[:,:,2]+35)).mean()>.98
    else:
        assert (a.min(axis=2)>170).mean()>.98
    # Isolate fine material structure rather than transferring distinctive
    # source marks, shadows, or large-scale compositional elements.
    low=np.asarray(patch.filter(ImageFilter.GaussianBlur(6)),dtype=np.float32)
    detail=a-low
    detail-=detail.mean(axis=(0,1),keepdims=True)
    gray=detail.mean(axis=2)
    sh,sw=gray.shape
    window=np.hanning(sh)[:,None]*np.hanning(sw)[None,:]
    power=np.abs(np.fft.fft2(gray*window))**2
    # Measure the source's radial spatial spectrum, then create a completely
    # new, independently phased realization over a full presentation field.
    # No copy, reflection, stamping, or repeated source patch is used.
    freq=np.hypot(np.fft.fftfreq(sh)[:,None],np.fft.fftfreq(sw)[None,:])
    n=min(sh,sw)
    bins=np.minimum((freq*n).astype(int),n-1)
    counts=np.bincount(bins.ravel(),minlength=n)
    sums=np.bincount(bins.ravel(),weights=power.ravel(),minlength=n)
    valid=counts>0
    spectrum=np.interp(np.arange(n),np.flatnonzero(valid),sums[valid]/counts[valid])
    spectrum=np.convolve(np.pad(spectrum,(1,1),mode='edge'),[.25,.5,.25],mode='valid')
    yy=np.fft.fftfreq(H)[:,None]
    xx=np.fft.rfftfreq(W)[None,:]
    radius=np.hypot(yy,xx)
    amplitude=np.sqrt(np.maximum(np.interp(radius*n,np.arange(n),spectrum),0))
    amplitude*=1-np.exp(-(radius/.035)**2)
    amplitude[0,0]=0
    rng=np.random.default_rng(seed)
    noise=rng.standard_normal((H,W),dtype=np.float32)
    f=np.fft.irfft2(np.fft.rfft2(noise)*amplitude,s=(H,W),axes=(0,1))
    f=(f-f.mean())/max(f.std(),1e-8)
    f=np.clip(f,-3.5,3.5).astype(np.float32)
    mean=a.mean(axis=(0,1))
    if base_mix is not None:
        rgb,opacity=base_mix
        mean=(1-opacity)*mean+opacity*np.asarray(rgb)
    # Preserve source-derived channel relationships, controlling only
    # exhibition-scale contrast. The original artwork remains byte-identical.
    gain=detail.std(axis=(0,1))
    gain=gain/max(gain.mean(),1e-8)
    surface=np.clip(mean[None,None,:]+f[:,:,None]*gain[None,None,:]*contrast,0,255).astype(np.uint8)
    output=dest/(name+'.webp')
    Image.fromarray(surface).save(output,format='WEBP',lossless=True,method=4)
    assert source.read_bytes()==original
    # Explicit anti-periodicity checks at old tile dimensions and other lags.
    z=surface.mean(axis=2).astype(np.float32); z-=z.mean()
    correlations={}
    for lag in [64,96,128,192,256,320,512]:
        for axis in [0,1]:
            x,y=(z[:-lag,:],z[lag:,:]) if axis==0 else (z[:,:-lag],z[:,lag:])
            corr=float((x*y).mean()/max(float(z.var()),1e-8))
            correlations[f'{axis}:{lag}']=corr
            assert abs(corr)<.12,(name,axis,lag,corr)
    manifest={'source':relative,'source_sha256':hashlib.sha256(original).hexdigest(),'crop_box':list(box),'source_size':list(im.size),'field_size':[W,H],'method':'source fine-detail spectrum, independent random phase, full non-repeating field','seed':seed,'presentation_contrast':contrast,'autocorrelation':correlations,'field_sha256':hashlib.sha256(output.read_bytes()).hexdigest()}
    (dest/(name+'.json')).write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
    print(name,'non-periodic field',W,H,'max tested correlation',max(abs(x) for x in correlations.values()))
    return 'background-color:rgb('+','.join(str(int(v)) for v in mean)+');background-image:url("/editorial/materials/'+name+'.webp");background-repeat:no-repeat;background-size:cover;background-position:center;color:#'+ink+';'

themes={
 'gold':field('gold-cloud-foil','images/festive/tosa-r10/gc-r07-four-panel-art.webp',(2636,1912,2892,2168),(2896,2172),731,([223,204,160],.70),'47361d',5.0),
 'red':field('banlan-red-paper','images/festive/psalm23.webp',(320,4,384,68),(720,2160),732,([144,61,50],.40),'fff1d7',4.5),
 'spring':field('spring-paper','images/leaves/bm010.webp',(32,28,128,124),(260,724),733,None,'394832',3.2),
}
for file,selectors in [('exhibition.css',lambda t:'#editorial-entry .feature-'+t),('unit.css',lambda t:'.collection.'+t+',.topic-grid a.'+t)]:
    with (root/'editorial'/file).open('a',encoding='utf-8') as f:
        f.write('\n/* GC-MATERIAL-R03 — continuous non-periodic surfaces */\n')
        for theme,declaration in themes.items():
            f.write(selectors(theme)+'{'+declaration+'}\n')
for p in [root/'index.html',root/'en/index.html',*list((root/'editorial').rglob('index.html')),*list((root/'en/editorial').rglob('index.html'))]:
    html=p.read_text()
    for version in ['R05.1','R04-fonts','GC-MATERIAL-R01','GC-MATERIAL-R02']:
        for css in ['exhibition.css','unit.css']:
            html=html.replace('/editorial/'+css+'?v='+version,'/editorial/'+css+'?v=GC-MATERIAL-R03')
    p.write_text(html)
print('GC-MATERIAL-R03: no tile, no mirroring, no periodic pattern')
