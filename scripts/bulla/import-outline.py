#!/usr/bin/env python3
"""Convert local SVG outlines to BULLA's existing candidate JSON contract.
Optional Inkscape stroke expansion + union. Only flat, closed outline output
is accepted; check normalized fill against the source at the same viewport.
No source image download or publication, no semantic glyph approval.
"""
import argparse, hashlib, io, json, subprocess, tempfile
from pathlib import Path
import xml.etree.ElementTree as ET
import cv2, cairosvg, numpy as np
from PIL import Image
from fontTools.svgLib.path import parse_path
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen

def raster(raw):
    return np.asarray(Image.open(io.BytesIO(cairosvg.svg2png(bytestring=raw,output_width=400,output_height=480))).convert('RGBA'))[:,:,3]>127

def topology(mask):
    # Pad background to distinguish the outer paper from holes.
    m=np.pad(mask,1);return [cv2.connectedComponents(m.astype('uint8'),connectivity=8)[0]-1,cv2.connectedComponents((~m).astype('uint8'),connectivity=4)[0]-2]

def convert(source, identifier, fuse=False):
    source=Path(source); raw=source.read_bytes()
    with tempfile.TemporaryDirectory() as td:
        p=Path(td)/'outline.svg'
        if fuse:
            subprocess.run(['inkscape',str(source.resolve()),'--batch-process',f'--actions=select-all;object-stroke-to-path;select-all;path-union;export-filename:{p};export-do'],check=True,capture_output=True)
            normalized=p.read_bytes()
        else: normalized=raw
    root=ET.fromstring(normalized); ns='{http://www.w3.org/2000/svg}'; view=root.attrib.get('viewBox')
    paths=list(root.iter(ns+'path'))
    if not view or len(paths)!=1 or paths[0] not in list(root) or any('transform' in x.attrib for x in (root,paths[0])):raise ValueError('Require a flat, normalized single SVG path and viewBox')
    rec=RecordingPen();parse_path(paths[0].attrib['d'],rec)
    if not rec.value or any(op not in ('moveTo','lineTo','curveTo','closePath') for op,_ in rec.value) or rec.value[-1][0]!='closePath':raise ValueError('Only closed M/L/C/Z contours accepted')
    if any(op=='moveTo' and i and rec.value[i-1][0]!='closePath' for i,(op,_) in enumerate(rec.value)):raise ValueError('Open subpath')
    b=BoundsPen(None);rec.replay(b);pen=SVGPathPen(None);rec.replay(pen)
    rebuilt=ET.Element('svg',{'xmlns':ns[1:-1],'viewBox':view});ET.SubElement(rebuilt,'path',{'d':pen.getCommands(),'fill':'#874434','fill-rule':'evenodd'})
    a,z=raster(raw),raster(ET.tostring(rebuilt)); iou=float((a&z).sum()/(a|z).sum()); ta,tz=topology(a),topology(z)
    if iou<.98 or ta!=tz:raise ValueError(f'Outline rejected: IoU={iou:.6f}; topology {ta} -> {tz}')
    return dict(id=identifier,source=source.name,sha256=hashlib.sha256(raw).hexdigest(),bounds=b.bounds,commands=rec.value,reviewStatus='research-only',metrics=dict(iou=iou,before=ta,after=tz,fused=fuse))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('inputs',nargs='+',type=Path);p.add_argument('-o','--output',required=True,type=Path);p.add_argument('--fuse',action='store_true');args=p.parse_args()
    items=[convert(x,x.stem,args.fuse) for x in args.inputs];args.output.write_text(json.dumps(items,ensure_ascii=False));print(json.dumps([{k:v for k,v in x.items() if k!='commands'} for x in items],ensure_ascii=False,indent=2))
