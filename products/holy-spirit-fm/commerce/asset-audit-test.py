import base64,io,subprocess,sys,tempfile
from pathlib import Path
from PIL import Image
with tempfile.TemporaryDirectory() as directory:
    root=Path(directory); images=root/"images";images.mkdir()
    b=io.BytesIO();Image.new("RGB",(800,2400)).save(b,format="PNG")
    encoded=base64.b64encode(b.getvalue()).decode()
    def svg(body): return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 800 2400">'+body+'</svg>'
    (images/"safe.svg").write_text(svg('<defs><image id="source" width="800" height="2400" xlink:href="data:image/png;base64,'+encoded+'"/></defs><use xlink:href="#source"/>'))
    (images/"remote.svg").write_text(svg('<image href="https://example.invalid/a.png"/>'))
    (images/"active.svg").write_text(svg('<script>alert(1)</script>'))
    (images/"invalid.svg").write_text(svg('<image href="data:image/png;base64,AAAA"/>'))
    subprocess.run([sys.executable,str(Path(__file__).with_name("asset-audit.py")),str(root),"a"*40,"--self-test"],check=True)
