import zlib,struct,math
def png(name,size,k):
    rows=bytearray()
    for y in range(size):
        rows.append(0)
        for x in range(size):
            u,v=(x+.5)/size-.5,(y+.5)/size-.5
            r=math.hypot(u,v)/k; a=(math.degrees(math.atan2(u,-v))+30)%360
            t=min(1,max(0,(u+v)+.5)); c=(21,22,26)
            red=tuple(int(p+(q-p)*t) for p,q in zip((211,42,72),(109,12,31)))
            if .23<r<.36 and a%60>4: c=red if a<60 else tuple(int(p+(q-p)*t) for p,q in zip((238,240,244),(107,111,122)))
            if r<.082: c=red
            rows.extend(c)
    def ch(t,d): return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    open('public/'+name,'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',size,size,8,2,0,0,0))+ch(b'IDAT',zlib.compress(bytes(rows),9))+ch(b'IEND',b''))
png('icon-192.png',192,1); png('icon-512.png',512,1); png('maskable-512.png',512,.85)
