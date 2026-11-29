print("SCRIPT STARTED", flush=True)

import struct

# رأس ICO
icon_dir = struct.pack('<HHHH', 0, 1, 1, 0)

# مدخل الصورة
width = 32
height = 32
colors = 0
reserved = 0
planes = 1
bit_count = 32
bytes_in_res = width * height * 4
offset = 22
icon_dir_entry = struct.pack('<BBBBHHII', width, height, colors, reserved, planes, bit_count, bytes_in_res, offset)

# بيانات الصورة (32x32، دائرة خضراء في الوسط مع حدود زرقاء)
pixels = bytearray()
for y in range(height):
    for x in range(width):
        dx = x - 16
        dy = y - 16
        dist = (dx * dx + dy * dy) ** 0.5
        if dist < 13:
            r, g, b, a = 34, 197, 94, 255  # أخضر
        elif dist < 16:
            r, g, b, a = 59, 130, 246, 220  # أزرق شفاف
        else:
            r, g, b, a = 0, 0, 0, 0  # شفاف
        pixels.extend([b, g, r, a])  # BGRA order

ico_data = icon_dir + icon_dir_entry + bytes(pixels)

print("Writing favicon.ico...", flush=True)
with open('public/favicon.ico', 'wb') as f:
    f.write(ico_data)

print("favicon.ico created successfully", flush=True)
