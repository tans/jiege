"""Package the same orange-cat mark for each desktop surface."""
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
with Image.open(root / "brand/jiege-cat.png") as source:
    mark = source.convert("RGBA")
if mark.width != mark.height:
    raise ValueError("Jiege AI icon source must be square")
resample = Image.Resampling.LANCZOS

def png(path, size):
    destination = root / path
    destination.parent.mkdir(parents=True, exist_ok=True)
    mark.resize((size, size), resample).save(destination, optimize=True)

png("public/logo.png", 256)
for size in [16, 24, 32, 48, 64, 128, 256, 512, 1024]:
    png(f"build/icons/png/{size}x{size}.png", size)
for name, size in [("tray-icon-mac.png", 18), ("tray-icon-mac@2x.png", 36), ("tray-icon.png", 24)]:
    png(f"resources/tray/{name}", size)
mark.save(root / "build/icons/mac/icon.icns", sizes=[(16,16),(32,32),(64,64),(128,128),(256,256),(512,512)])
icon_sizes = [(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)]
mark.save(root / "build/icons/win/icon.ico", sizes=icon_sizes)
mark.save(root / "resources/tray/tray-icon.ico", sizes=[(16,16),(24,24),(32,32)])
