"""Two soft companions for the dune flight, modeled in Blender 4.3 from the
supplied desert reference. No files, add-ons or switches are required.
+Y forward, +Z up; deck plane z=0. All mesh transforms are local to the named
performance pivots. To animate, add offsets to the initial pivot rotations.
"""
import math
import bpy
from math import pi, sin, cos
from mathutils import Vector

TAU = 2*pi

def _linear(hex24):
    a = [((hex24 >> b) & 255) / 255 for b in (16,8,0)]
    return tuple(v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4 for v in a) + (1.,)

def _mat(name, rgb, rough=.8, nap=False):
    ma=bpy.data.materials.new("Surf / "+name)
    rgba=_linear(rgb)
    ma.diffuse_color=rgba
    ma.roughness=rough
    ma.use_nodes=True
    nt=ma.node_tree
    bs=nt.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=rgba
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Specular IOR Level'].default_value=.22 if rough>.55 else .38
    if nap:
        bs.inputs['Sheen Weight'].default_value=.20
        bs.inputs['Sheen Roughness'].default_value=.63
        bs.inputs['Sheen Tint'].default_value=tuple(.38+.62*v for v in rgba)
        # A very fine nap without particle hair. Object coordinates keep this
        # locked to the cloth even during banking, ear flapping or a head turn.
        uv=nt.nodes.new('ShaderNodeTexCoord'); uv.location=(-790,-270)
        tex=nt.nodes.new('ShaderNodeTexNoise'); tex.location=(-575,-270)
        tex.inputs['Scale'].default_value=160
        tex.inputs['Detail'].default_value=1.0
        bump=nt.nodes.new('ShaderNodeBump'); bump.location=(-265,-230)
        bump.inputs['Distance'].default_value=.0025
        bump.inputs['Strength'].default_value=.095
        nt.links.new(uv.outputs['Object'],tex.inputs['Vector'])
        nt.links.new(tex.outputs['Fac'],bump.inputs['Height'])
        nt.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
    return ma

def _rig(name,parent=None,xyz=(0,0,0),rot=(0,0,0)):
    o=bpy.data.objects.new(name,None)
    bpy.context.collection.objects.link(o)
    o.empty_display_type='PLAIN_AXES'
    o.empty_display_size=.09
    o.parent=parent; o.location=xyz; o.rotation_euler=rot
    o['performance_pivot']=name
    return o

def _shape(name,parent,verts,faces,ma,xyz=(0,0,0),rot=(0,0,0)):
    me=bpy.data.meshes.new(name)
    me.from_pydata(verts,[],faces); me.update()
    me.materials.append(ma)
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(name,me)
    bpy.context.collection.objects.link(o)
    o.parent=parent; o.location=xyz; o.rotation_euler=rot
    return o

def _rings(name,pa,rows,ma,xyz=(0,0,0),rot=(0,0,0),cap=True):
    n=len(rows[0])
    faces=[]
    for i in range(len(rows)-1):
        a=i*n
        for j in range(n):
            k=(j+1)%n
            faces.append((a+j,a+k,a+k+n,a+j+n))
    if cap:
        faces.extend([tuple(reversed(range(n))),tuple(range((len(rows)-1)*n,len(rows)*n))])
    return _shape(name,pa,[v for row in rows for v in row],faces,ma,xyz,rot)

def _pow(x,p):
    return math.copysign(abs(x)**p,x)

def _soft(name,pa,xyz,rad,ma,rot=(0,0,0),p=.96,taper=0.,n=24,m=16,lean=0.):
    # Slightly fuller lower cheeks and flanks than a sphere. Tiny flat end
    # disks, rather than duplicated pole vertices, avoid collapsed quads.
    rows=[]
    x,y,z=rad
    for i in range(m+1):
        t=pi*((i+.05)/(m+.1)-.5)
        h=_pow(sin(t),p)
        a=cos(t)**p*(1-taper*h)
        rows.append([(x*a*cos(TAU*j/n),y*a*sin(TAU*j/n)+lean*h,z*h) for j in range(n)])
    return _rings(name,pa,rows,ma,xyz,rot)

def _sweep(name,pa,spec,ma,guide=(1,0,0),n=20):
    """Rounded loft with parallel transported broad axis. Each station is
    x,y,z,half width,half depth. Guide defines plane of the first cross section."""
    pts=[Vector(v[:3]) for v in spec]
    ax=Vector(guide)
    rows=[]
    for i,(_,_,_,a,b) in enumerate(spec):
        direction=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
        ax=(ax-ax.dot(direction)*direction).normalized()
        ay=direction.cross(ax)
        rows.append([tuple(pts[i]+ax*(a*cos(TAU*j/n))+ay*(b*sin(TAU*j/n))) for j in range(n)])
    return _rings(name,pa,rows,ma)

def _stroke(name,pa,points,r,ma):
    return _sweep(name,pa,[(*pt,r,r) for pt in points],ma,(0,1,0),10)

def _front(x,z,r,p,taper):
    t=z/r[2]
    a=(max(.0001,1-abs(t)**(2/p)))**(p/2)*(1-taper*t)
    return r[1]*math.sqrt(max(.0001,a*a-(x/r[0])**2))

def _face(h,label,colors,dog):
    r,p,taper=((.647,.555,.510),.89,.145) if dog else ((.486,.452,.423),.9,.10)
    fur,ink,blush=colors
    _soft(label+".cheeks",h,(0,0,0),r,fur,p=p,taper=taper,n=48,m=32)
    for s,side in ((-1,'.L'),(1,'.R')):
        ex,ez=(s*.253,-.001) if dog else (s*.201,.001)
        ey=_front(ex,ez,r,p,taper)
        eye_size=.0475 if dog else .042
        _soft(label+".eye"+side,h,(ex,ey+.008,ez),(eye_size,.030,eye_size*1.12),ink,(0,0,-s*.35),p=.93,n=18,m=12)
        _soft(label+".glint"+side,h,(ex+.011+s*.009,ey+.033,ez+.020),(.012,.008,.012),_P['glint'],n=10,m=8)
        # Embroidered cheek patches follow the curvature of the face.
        cx,cz=(s*.354,-.104) if dog else (s*.280,-.087)
        rx,rz=(.077,.034) if dog else (.062,.030)
        rows=[]
        for i in range(6):
            t=.01+.99*i/5
            row=[]
            for j in range(24):
                x=cx+rx*t*cos(TAU*j/24); z=cz+rz*t*sin(TAU*j/24)
                row.append((x,_front(x,z,r,p,taper)+.0045-.002*t*t,z))
            rows.append(row)
        _rings(label+'.blush'+side,h,list(reversed(rows)),blush,cap=False)
    if dog:
        _soft(label+'.nose',h,(0,.567,-.048),(.059,.038,.036),ink,p=.86,taper=-.19,n=24)
        def at(x,z): return (x,_front(x,z,r,p,taper)+.008,z)
        _stroke(label+'.nose.stitch',h,[at(0,-.057),at(0,-.088),at(0,-.098)],.012,ink)
        for s,side in ((1,'.R'),(-1,'.L')):
            line=[at(s*.110*t,-.096-.042*sin(pi*t)-.006*t) for t in (i/12 for i in range(13))]
            _stroke(label+'.smile'+side,h,line,.0135,ink)
            _soft(label+'.stitch'+side,h,line[-1],(.0135,)*3,ink,n=10,m=8)
    else:
        _soft(label+'.muzzle',h,(0,.401,-.092),(.205,.145,.150),_P['muzzle'],p=.89,n=30,m=20)
        _soft(label+'.nose',h,(0,.535,-.049),(.086,.053,.053),ink,p=.85,taper=-.16,n=24)
        def at(x,z): return (x,.401+_front(x,z+.092,(.205,.145,.150),.89,0)+.004,z)
        _stroke(label+'.nose.stitch',h,[at(0,-.070),at(0,-.095),at(0,-.126)],.010,ink)
        line=[at(x*.087,-.157+.035*x*x) for x in (i/8 for i in range(-8,9))]
        _stroke(label+'.smile',h,line,.0115,ink)
        _stroke(label+'.smile.join',h,[at(0,-.113),at(0,-.153)],.010,ink)

def _cap(h):
    cap=_rig("Pudding.Beret",h,(-.030,-.038,.376),(.019,-.072,.08))
    wool=_P['cocoa']
    rows=[]
    # Broad lower fold, shallow asymmetrical crown, tiny felt stalk.
    for z,rx,ry in ((-.024,.285,.26),(-.012,.34,.295),(.007,.384,.336),(.025,.398,.351),
                    (.046,.401,.357),(.082,.393,.353),(.111,.375,.340),(.147,.331,.303),
                    (.174,.271,.251),(.195,.207,.193),(.212,.126,.117),(.218,.052,.049),(.219,.012,.011)):
        rows.append([(rx*cos(TAU*j/40)-z*.135,ry*sin(TAU*j/40)-z*.09,z) for j in range(40)])
    _rings('Pudding.beret.felt',cap,rows,wool)
    _sweep('Pudding.beret.stem',cap,[(-.028,-.018,.201,.045,.043),(-.030,-.019,.23,.046,.045),(-.039,-.022,.270,.046,.042),(-.044,-.023,.282,.041,.038),(-.048,-.024,.294,.029,.026),(-.05,-.024,.299,.012,.010)],wool,n=16)

def _pudding():
    root=_rig('Pudding')
    gold=_P['custard']; ink=_P['choc']
    _soft('Pudding.haunch',root,(0,-.19,.552),(.639,.715,.502),gold,(.155,0,0),p=.87,taper=.175,n=40,m=26,lean=.088)
    head=_rig('Pudding.Head',root,(.006,.370,1.050),(.003,.048,-.04))
    _face(head,'Pudding',(gold,ink,_P['apricot']),True)
    _cap(head)
    for s,side in ((-1,'.L'),(1,'.R')):
        ear=_rig('Pudding.Ear'+side,head,(s*.499,-.022,.136),(-s*.08,.02*s,0))
        # The two ears trail behind at different heights like short windsocks.
        prof=[(-.028,.019,.014,.097,.074),(.04,-.014,-.009,.124,.093),(.130,-.073,-.060,.139,.104),
              (.221,-.155,-.110,.159,.117),(.312,-.254,-.166,.183,.131),(.396,-.354,-.210,.196,.148),
              (.456,-.446,-.240,.191,.153),(.503,-.516,-.253,.170,.143),(.531,-.562,-.258,.134,.116),
              (.554,-.600,-.26,.090,.081),(.566,-.620,-.26,.041,.037),(.569,-.625,-.26,.012,.01)]
        _sweep('Pudding.floppy'+side,ear,[(s*x,y,z-s*.108*(x/.57),a,b) for x,y,z,a,b in prof],gold,(0,0,1),24)
        _soft('Pudding.back_leg'+side,root,(s*.371,-.512+.044*s,.228),(.200,.239,.218),gold,(.42,.11*s,-s*.14),p=.91)
        _soft('Pudding.foot'+side,root,(s*.392,-.558+.044*s,.122),(.186,.237,.123),gold,(0,0,-s*.135),p=.81)
        _soft('Pudding.heel'+side,root,(s*.392,-.649+.044*s,.047),(.126,.140,.047),_P['caramel'],p=.89,n=18,m=10)
        _sweep('Pudding.fore_leg'+side,root,[(s*.351,.220,.594,.145,.146),(s*.395,.270,.501,.162,.165),
               (s*.443,.332,.386,.158,.169),(s*.459,.415,.263,.148,.159),(s*.443,.508,.164,.145,.147),
               (s*.439,.558,.128,.122,.138)],gold,(1,0,0))
        _soft('Pudding.front_paw'+side,root,(s*.436,.576+.020*s,.118),(.153,.206,.119),gold,(0,0,-s*.09),p=.805)
        _soft('Pudding.toes'+side,root,(s*.436,.643+.020*s,.046),(.116,.138,.046),_P['caramel'],p=.89,n=18,m=10)
    tail=_rig('Pudding.Tail',root,(-.159,-.741,.598))
    _soft('Pudding.pom',tail,(-.056,-.139,.082),(.158,.172,.164),gold,p=.99)
    return root

def _scarf(root):
    blue=_P['ocean']; light=_P['ice']
    for name,z,angle,rx,ry,rz,m in [('fold',.932,-.085,.444,.470,.129,blue),('wrap',.993,.087,.445,.477,.117,blue),
                                      ('hem',.883,-.085,.421,.453,.089,light)]:
        _soft('Bear.scarf.'+name,root,(0,.051,z),(rx,ry,rz),m,(.03,angle,0),p=.79,n=36,m=16)
    _soft('Bear.scarf.knot',root,(.229,-.346,.962),(.148,.146,.15),blue,(.2,.15,.35),p=.75)
    for n,(x,y,z,w,amplitude) in enumerate([(.227,-.375,.999,.108,1.),(.259,-.382,.943,.084,.8)]):
        stem=_rig('Bear.Scarf.'+('A' if n==0 else 'B'),root,(x,y,z))
        def at(t):
            return (amplitude*(.49*t+.045*sin(6*t))+.24*n*t,-amplitude*1.03*t,
                    .073*sin(7*t)+.102*t-.25*n*t+.018*sin(11*t))
        def band(label,start,end,m,inflate):
            rows=[]
            for i in range(1+max(4,int(24*(end-start)))):
                t=start+(end-start)*i/max(4,int(24*(end-start)))
                rows.append((*at(t),w*(.72+.26*t+.08*cos(t*7))*inflate,.028*inflate))
            _sweep(label,stem,rows,m,(.18,0,1),12)
        band('Bear.streamer.'+str(n),0,1,blue,1)
        band('Bear.stripe.'+str(n),.821,.877,light,1.045)
        band('Bear.piping.'+str(n),.900,.918,light,1.045)
        for j in (-1,0,1):
            x1,y1,z1=at(1); x2,y2,z2=at(1.079-.009*j*j)
            _sweep('Bear.fringe.'+str(n)+'.'+str(j),stem,[(x1-.01,y1+.031,z1+j*w*.56,.028,.02),
                  (x1,y1,z1+j*w*.56,.027,.020),(x2,y2,z2+j*w*.69,.022,.016)],blue,(0,0,1),10)

def _bear():
    root=_rig('Bear')
    fur=_P['snow']; ink=_P['ink']
    _soft('Bear.torso',root,(0,-.044,.621),(.478,.438,.544),fur,(.08,.028,0),p=.893,taper=.208,n=36,m=24,lean=.111)
    for s,side in ((-1,'.L'),(1,'.R')):
        _soft('Bear.thigh'+side,root,(s*.241,.129*s,.321),(.222,.260,.288),fur,(-.23,.20*s,-.18*s),p=.89)
        _soft('Bear.paw'+side,root,(s*.295,.173*s+.025,.142),(.210,.285,.143),fur,(0,0,-s*.19),p=.80)
        _soft('Bear.pad'+side,root,(s*.305,.173*s-.005,.042),(.159,.219,.043),_P['pad'],p=.80,n=20,m=12)
        arm=_rig('Bear.Arm'+side,root,(s*.290,.027,.841),(-.02,-.089*s,-.163))
        prof=[(-.054,.013,.032,.092,.104),(.022,.006,.006,.133,.139),(.104,-.008,-.028,.144,.143),
              (.181,-.028,-.072,.141,.144),(.249,-.053,-.132,.132,.135),(.323,-.078,-.201,.126,.128),
              (.390,-.092,-.264,.132,.127),(.439,-.092,-.302,.123,.117),(.476,-.094,-.332,.094,.091),
              (.503,-.097,-.354,.055,.054),(.511,-.097,-.362,.019,.018)]
        _sweep('Bear.sleeve'+side,arm,[(s*x,y-.20*s*x,z-.17*s*x,a,b) for x,y,z,a,b in prof],fur,(0,1,0))
        _soft('Bear.handpad'+side,arm,(s*.431,-.092-.20*s*.431,-.399-.17*s*.431),(.068,.079,.029),_P['pad'],(0,.4*s,0),n=16,m=10)
    tail=_rig('Bear.Tail',root,(0,-.387,.473))
    _soft('Bear.puff',tail,(0,-.092,.036),(.112,.117,.115),fur)
    _scarf(root)
    head=_rig('Bear.Head',root,(.015,.106,1.314),(.022,-.042,.055))
    _face(head,'Bear',(fur,ink,_P['rose']),False)
    for s,side in ((-1,'.L'),(1,'.R')):
        ear=_rig('Bear.Ear'+side,head,(s*.337,-.042,.282),(0,0,-s*.271))
        _soft('Bear.ear'+side,ear,(0,0,0),(.136,.101,.139),fur,p=.89)
        _soft('Bear.earInset'+side,ear,(s*.007,.073,.011),(.084,.036,.089),_P['ear'],p=.90,n=20,m=14)
    return root

_P={}
def make_characters():
    """Create one pair. Return the two Blender root objects, indexed by role."""
    _P.clear()
    _P.update({
        'custard':_mat('Custard chenille',0xFFDD83,.84,True),
        'cocoa':_mat('Cocoa felt',0x643629,.90,True),
        'caramel':_mat('Caramel heel',0xA5653E,.88),
        'choc':_mat('Chocolate button',0x381B18,.37),
        'apricot':_mat('Apricot stitch',0xF4A275,.87),
        'glint':_mat('Catch light',0xFFFDF4,.23),
        'snow':_mat('Snow chenille',0xFFF9F0,.84,True),
        'muzzle':_mat('Warm ivory',0xFFF1DB,.78,True),
        'ear':_mat('Ear lining',0xDFC0AF,.87),
        'pad':_mat('Paw pads',0xAC8D88,.80),
        'ink':_mat('Black tea',0x271D26,.41),
        'rose':_mat('Rose stitch',0xF2AC9E,.86),
        'ocean':_mat('Cobalt cashmere',0x2A69C8,.9,True),
        'ice':_mat('Ice stripe',0x94DFFF,.85,True),
    })
    pair={'pudding':_pudding(),'bear':_bear()}
    return pair

if __name__=='__main__':
    make_characters()
