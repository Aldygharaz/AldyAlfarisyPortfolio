# Dijalankan dari toko.py: gabung per ruangan, buang muka yang tidak pernah terlihat, satu peta UV, panggang, ekspor.
NAMA, UTUH = globals().get('NAMA', 'toko'), globals().get('UTUH', False); SIAP = globals().get('SIAP')  # SIAP(i, O, SISA): lampu dan benda yang tampil saat potong ke-i dipanggang.
# UTUH: kulit toko, semua potong saling membayangi dan terlihat dari dua sisi
SIZE, SPP = int(A[0]) if A else 1024, int(A[1]) if len(A) > 1 else 64
# semua arah pandang di situs (relatif ke ruangan): tiga ruangan berjajar, bertumpuk di HP, dan dari dekat
MATA = globals().get('MATA') or [T(x, y, z) for x in (-3, 5, 13) for y in (6, 9) for z in (20,)] + [T(x, y, 20) for x in (3, 7) for y in (1.5, 5.6, 10)] + [T(x, y, z) for x in (-1.2, .5, 2.2) for y in (1.2, 2.4) for z in (5.5, 8)]
O, SISA, t0 = [], [], time.time()
for q in RUANG:
    bpy.ops.object.select_all(action='DESELECT'); dg = bpy.context.evaluated_depsgraph_get(); baru = []
    for padat, x in q.isi:
        me = bpy.data.meshes.new_from_object(x.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); y = bpy.data.objects.new(q.nama, me); S.collection.objects.link(y); baru.append(y)
        a = me.attributes.new('padat', 'FLOAT', 'FACE'); a.data.foreach_set('value', [padat] * len(me.polygons))
    for _, x in q.isi: bpy.data.objects.remove(x)
    for y in baru: y.select_set(True)
    bpy.context.view_layer.objects.active = baru[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; me = o.data
    daun = {i for i, m in enumerate(me.materials) if 'daun' in m.name}  # daun tipis satu sisi, terlihat juga dari belakang
    for f in me.polygons: f.select = not UTUH and not getattr(q, 'utuh', False) and f.material_index not in daun and all((e - f.center).dot(f.normal) <= 0 for e in MATA)
    n0 = len(me.polygons); buang = any(f.select for f in me.polygons); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE'); buang and bpy.ops.mesh.separate(type='SELECTED'); bpy.ops.object.mode_set(mode='OBJECT')
    sisa = [x for x in bpy.context.selected_objects if x is not o and x.type == 'MESH' and x not in O]; SISA.append(sisa); O.append(o); o.data.uv_layers.new(name='bake'); print(q.nama, 'muka', n0, 'terlihat', len(o.data.polygons))
bpy.ops.object.select_all(action='DESELECT')
for o in O: o.data.uv_layers.active = o.data.uv_layers['bake']; o.data.uv_layers['bake'].active_render = True; o.select_set(True)
bpy.context.view_layer.objects.active = O[0]; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0, area_weight=.2, scale_to_bounds=False); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
for o in O:
    me = o.data; u = np.empty(len(me.loops) * 2, np.float32); d = me.uv_layers['bake'].data; d.foreach_get('uv', u); p = np.empty(len(me.polygons), np.float32); me.attributes['padat'].data.foreach_get('value', p); lt = np.empty(len(me.polygons), int); me.polygons.foreach_get('loop_total', lt); d.foreach_set('uv', (u.reshape(-1, 2) * np.repeat(p, lt)[:, None]).ravel())
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=.0022); bpy.ops.object.mode_set(mode='OBJECT'); print('UV', round(time.time() - t0, 1), 's')

im = bpy.data.images.new('toko', SIZE, SIZE, float_buffer=True); S.cycles.samples = SPP; S.render.bake.view_from = 'ACTIVE_CAMERA'; S.render.bake.use_clear = False; S.render.bake.margin_type = 'EXTEND'
for m in MAT.values(): t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; u = m.node_tree.nodes.new('ShaderNodeUVMap'); u.uv_map = 'bake'; m.node_tree.links.new(u.outputs[0], t.inputs[0]); m.node_tree.nodes.active = t
arah(cam, (2.6, 4.2, 12), (0, 1.2, 0))
for i, o in enumerate(O):
    if SIAP: SIAP(i, O, SISA)
    elif UTUH:  # atap sendirian; dinding dengan atap yang sedikit diangkat, supaya ada bayangan tepinya tapi sambungannya tidak menghitam
      for j, x in enumerate(O): x.hide_render = j != i and (j != 2 or i == 2); x.location.z = .16 if j == 2 != i else 0
    else:
      for j in range(3): [x.__setattr__('hide_render', i != j) for x in [O[j]] + SISA[j]]
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='COMBINED', margin=max(3, SIZE // 512), margin_type='EXTEND', use_clear=False)
px = np.empty(SIZE * SIZE * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(SIZE, SIZE, 4)[::-1]; np.save(os.path.join(OUT, NAMA + '.npy'), px[..., :3].astype(np.float16)); np.save(os.path.join(OUT, NAMA + '-isi.npy'), px[..., 3] > .5); print('PANGGANG', S.cycles.device, round(time.time() - t0, 1), 's')
# bayangan di bawah ruangan
if NAMA == 'toko':
  me = bpy.data.meshes.new('lt'); me.from_pydata([(-4.6, -4.1, -.215), (4.6, -4.1, -.215), (4.6, 4.1, -.215), (-4.6, 4.1, -.215)], [], [(0, 1, 2, 3)]); me.uv_layers.new(name='bake'); me.uv_layers['bake'].data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); lt = bpy.data.objects.new('lt', me); S.collection.objects.link(lt); m = mat('#ffffff', 1); me.materials.append(m)
  m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0; im2 = bpy.data.images.new('alas', 256, 256, float_buffer=True); t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im2; m.node_tree.nodes.active = t; S.cycles.samples = 1024
  bpy.ops.object.select_all(action='DESELECT'); lt.select_set(True); bpy.context.view_layer.objects.active = lt; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=0); a = np.empty(256 * 256 * 4, np.float32); im2.pixels.foreach_get(a); np.save(os.path.join(OUT, 'alas.npy'), a.reshape(256, 256, 4)[::-1, :, :3])

kepala, badan, tot = [], b'', 0
def pisah(a):
    d = np.diff(a.astype(np.int64), axis=0, prepend=0); d = ((d + 32768) & 0xffff) - 32768; z = (((d << 1) ^ (d >> 63)) & 0xffff).T.ravel().astype('<u2'); return (z & 255).astype('u1').tobytes() + (z >> 8).astype('u1').tobytes()
for q_, o in zip(RUANG, O):
    me = o.data; me.calc_loop_triangles(); C = len(me.loops); co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); vi = np.empty(C, int); me.loops.foreach_get('vertex_index', vi); uv = np.empty(C * 2); me.uv_layers['bake'].data.foreach_get('uv', uv)
    P = co[vi][:, [0, 2, 1]] * [1, 1, -1] - [0, getattr(q_, 'turun', 0), 0]; assert np.abs(P).max() < 4, 'di luar 4 m: beri turun'; q = np.concatenate([np.round(P / 4 * 8191), np.round(np.clip(uv.reshape(-1, 2), 0, 1) * 8191)], 1).astype(np.int32)
    un, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel(); tri = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('loops', tri); ix = inv[tri]
    T3 = un[ix.reshape(-1, 3)][:, :, :3]; ok = np.abs(np.cross(T3[:, 1] - T3[:, 0], T3[:, 2] - T3[:, 0])).sum(1) > 0; ix = ix.reshape(-1, 3)[ok].ravel()
    urut = np.full(len(un), -1); _, awal = np.unique(ix, return_index=True); pakai = ix[np.sort(awal)]; urut[pakai] = np.arange(len(pakai)); un = un[pakai]; ix = urut[ix]; assert len(un) < 65536
    # 13 bit per sumbu (0,5 mm per langkah di ruangan 4 m) cukup, dan jauh lebih kecil
    kepala.append([len(un), len(ix)]); badan += pisah(un[:, :3]) + pisah(un[:, 3:]) + pisah(ix[:, None]); tot += len(ix) // 3
j = json.dumps(dict(rooms=kepala, screens=LAYAR), separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(os.path.join(OUT, NAMA + '.bin'), 'wb').write(struct.pack('<I', len(j)) + j + badan); import gzip; print('SEGITIGA', tot, 'gzip', len(gzip.compress(badan, 9)) // 1024, 'KB', 'waktu', round(time.time() - t0, 1), 's')
