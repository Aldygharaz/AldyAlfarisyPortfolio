# python scripts/shop/merek.py: huruf situs (Archivo, lebar dan tebal) menjadi out/merek.ttf untuk papan nama toko di muka.py
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
D = os.path.dirname(os.path.abspath(__file__)); f = TTFont(D + '/../../node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2'); f.flavor = None
instantiateVariableFont(f, dict(wght=850, wdth=112)).save(D + '/out/merek.ttf')
