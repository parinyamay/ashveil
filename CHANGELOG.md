# ASHVEIL · Patch Notes

## v4.3.1 · Music of Aethermoor

[ฟังเทียบเพลงเก่าและใหม่](https://parinyamay.github.io/ashveil/sound-room.html) · [HTML ออฟไลน์](https://parinyamay.github.io/ashveil/ASHVEIL-v4.3.1.html)

- เขียนเพลงใหม่ให้ถ่านไฟสุดท้าย กำแพง ป่า คุก วิหาร สะพาน และเวียร์ แต่ละพื้นที่ใช้ทำนอง เครื่องดนตรี และจังหวะเฉพาะตัว
- ห้องพัก หีบ ศาล และทางลับเล่นทำนองพื้นที่ด้วยเสียงกล่องดนตรี ห้อง Elite เพิ่มเสียงแตรและกลอง ระหว่างเลือกพรหรือหยุดเกมจะลดเสียงลงโดยรักษาตำแหน่งเพลง
- New location-specific arrangements keep their own pulse during combat. Veyr now has a royal fanfare separate from the menu. Combat rules and Trial records are unchanged.

## v4.3 · Combat Balance & Dynamic Atmosphere

[เล่นเกม](https://parinyamay.github.io/ashveil/) · [HTML ออฟไลน์](https://parinyamay.github.io/ashveil/ASHVEIL-v4.3.html) · [ผลก่อนและหลัง](docs/balance-v4.3.md)

| อาวุธ | เบา ดาเมจ / แรง | หนัก ดาเมจ / แรง | แรงที่ใช้ต่อท่าหนัก 1–3 |
|---|---|---|---|
| ดาบใหญ่ | 26 / 18 | 55 / 34 | 34, 22, 15 |
| หอก | 23 / 17 | 48 / 31 | 31, 20, 14 |
| ค้อน | 36 / 27 | 76 / 47 | 47, 31, 21 |
| ดาบคู่ | 16 / 11 | 36 / 23 | 23, 15, 10 |

- หอกได้โบนัส 15% ในช่วงปลาย 26% ของระยะ ค้อนหนักทะลุโล่ ดาบคู่โจมตีด้านหลังแรงขึ้น 18% และกลิ้งได้หลังผ่าน 80% ของท่า ดาบใหญ่ชะงักศัตรูได้นานขึ้น
- คงโบนัสปิดชุดเบา 15% และหนัก 25% ค้อนใช้รวม 99 ก่อนคิดการฟื้นแรง ฟื้นแรงพื้นฐาน 30 ต่อวินาที ยาฟื้น 45
- ลดการโจมตีซ้อน ปรับท่าง้าง Hound และระยะลอย Wraith เพิ่มช่วงพักท่าหนักและท่า Elite เพิ่ม HP บอสเพื่อให้เห็นการเปลี่ยนเฟสและอ่านท่าได้หลายรอบ
- ออร่าฟ้า แดง ทอง พร้อมรูปทรงและเสียงเตือน ปรับได้ในตั้งค่า เพลงเพิ่มชั้นตามสถานการณ์และลดเสียงช่วงเตือน
- Trial ใช้กติกาใหม่แยกจาก PB เดิม นับเวลาหยุดภาพขณะปะทะ ปรับ SS ต่ำกว่า 3 นาที และ S ต่ำกว่า 4 นาที เพราะบอสใช้เวลานานขึ้น คง A ต่ำกว่า 5 นาที B ต่ำกว่า 7 นาที
- ปรับดาบคู่จากค่าทดลอง 15/34 เป็น 16/36 เพื่อลดช่องว่างเวลา Trial ลดความเสียหาย Warden และ Wraith และชะลอการยิงซ้อนในคุกหลังพบว่าผู้เล่นจำลองหมดแรงขณะถูกโจมตีต่อเนื่อง

### English summary

New weapon traits, discounted heavy chains and staggered enemy attacks. The 200 ms parry window now has visual and audio cues. Combat music follows threat level, with independent audio and accessibility controls. Trial v4.3 keeps the previous PB visible and uses separate records with revised rank times. Ring and Fan controls remain available.

## v4.2.1 · Mobile controls

- ใช้จอยซ้ายเดินซ้ายขวา พร้อมกดโจมตีด้วยนิ้วขวาได้ ยกนิ้วแล้วจอยคืนกลาง
- วงแหวนเป็นค่าเริ่มต้น ปุ่มโจมตีเบาอยู่ตรงกลาง โจมตีหนักอยู่ด้านบน ปัดและกลิ้งอยู่ซ้าย กระโดดและใช้ยาอยู่ขวา
- เปลี่ยนเป็นแบบพัดได้ใน ตั้งค่า → ปุ่มสัมผัส ทั้งสองแบบเก็บขวดยาไว้ฝั่งขวา
- Drag the left stick to move. The right ring puts light attack in the centre and healing below jump. Settings → Touch controls switches between Ring and Fan. Trial records and combat timings carry over from v4.2.

## v4.2 · Trial of Ash

[เล่นเกม](https://parinyamay.github.io/ashveil/) · [เกมออฟไลน์](https://parinyamay.github.io/ashveil/ASHVEIL-v4.2.html) · [คู่มือไทยและอังกฤษ](README.txt)

- เปลี่ยน Classic เป็น Trial of Ash ปลดล็อกเมื่อจบ Story บทที่ 1 รองรับเซฟที่ชนะแล้ว สถิติ Classic เดิมแสดงแยก
- แข่งบนเส้นทาง 4 ห้องเดิม ใช้ seed 17 เพิ่มศัตรู 3 ตัวต่อห้องปกติและเพิ่ม HP ศัตรูรวมบอส 50% เฉพาะ Trial
- เพิ่มพร Last Resolve เพิ่มดาเมจ 35% เมื่อ HP ต่ำกว่า 30% ชุดพรทั้งสามห้องคงที่
- จับเวลาระดับมิลลิวินาที แสดงเวลาแยกห้อง เวลาสะสม และส่วนต่างจาก PB เลือกพรระหว่างจับเวลา
- กด Tab ดูเวลา กด T ค้าง 1 วินาทีเริ่มใหม่ การหยุดหรือสลับแท็บทำให้รอบนั้นเป็นรอบฝึก
- เพิ่มหน้าสถิติ ประวัติ 10 รอบและตรา 6 แบบ รอบฝึกไม่มีผลต่อสถิติแข่งขันหรือรางวัล

### English summary

Trial of Ash replaces Classic after a Chapter I clear. The fixed four-room course adds three foes per regular room and increases enemy health by 50% in Trial only. Last Resolve boosts damage by 35% below 30% HP. Track cumulative splits against your best run, earn six cosmetic emblems and review ten recent attempts. Pause or focus loss marks a run as practice. Story progress and legacy Classic statistics are preserved separately.

## v4.1 · The Shattered Kingdom

[เล่นบนเว็บ](https://parinyamay.github.io/ashveil/) · [ดาวน์โหลดเกมออฟไลน์](https://parinyamay.github.io/ashveil/ASHVEIL-v4.1.html) · [ดูแอนิเมชัน](https://parinyamay.github.io/ashveil/sprites.html)

### คอมโบโจมตี

- กด **J** หรือแตะโจมตีเบา 4 ครั้ง ท่าสุดท้ายแรงขึ้น **15%** เหมือนเดิม
- กด **K** หรือแตะโจมตีหนัก 3 ครั้ง ท่าสุดท้ายแรงขึ้น **25%** เคลจะถ่ายน้ำหนักระหว่างท่า 2 และ 3 โดยอัตโนมัติ ช่วงนี้ไม่มีดาเมจและยังโดนขัดจังหวะได้
- กดล่วงหน้าได้ครั้งละหนึ่งท่า สัญลักษณ์ข้างแถบสตามินาแสดง 4 ช่องสำหรับชุดเบา และ 3 ช่องสำหรับชุดหนัก
- การนับคอมโบขึ้นกับท่าที่ออก การสลับระหว่างเบาและหนักเริ่มชุดใหม่ การเดิน เปลี่ยนอาวุธ ใช้ท่าอื่น ถูกตีจนเสียจังหวะ หรือเว้นเกิน 0.16 วินาทีหลังจบท่าจะตัดคอมโบ
- เมื่อตีขณะอยู่กลางอากาศหรือสวนกลับหลังปัดสำเร็จ ยังคงใช้ท่ากระโดดทุบหรือคริติคอลตามสถานการณ์

| อาวุธ | เบา 1–3 → 4 | หนัก 1–2 → 3 | เวลาง้างเพิ่มก่อนท่าหนัก 3 | ท่าจบชุดหนัก |
| --- | ---: | ---: | ---: | --- |
| ดาบใหญ่ | 24 → 28 | 52 → 65 | 0.16 วินาที | ผ่าดาบเต็มแรง |
| หอก | 22 → 25 | 49 → 61 | 0.13 วินาที | พุ่งแทงสุดระยะ |
| ค้อนศึก | 37 → 43 | 78 → 98 | 0.22 วินาที | ทุบสะเทือนพื้น |
| ดาบคู่ | 16 → 18 | 35 → 44 | 0.10 วินาที | พุ่งฟันไขว้ |

ตัวเลขเป็นดาเมจรวมต่อการกดหนึ่งครั้งก่อนผลของพรหรือโล่ ปัดเป็นจำนวนเต็มหลังคิดโบนัส ดาบคู่ท่าหนัก 1 และ 2 ทำดาเมจสองครั้ง ครั้งละ 17 และ 18 ส่วนท่าที่ 3 รวมสองคมเป็นการปะทะเดียว

### การเคลื่อนไหวและสมดุล

- เคลใช้ท่าเตรียมเฉพาะอาวุธ ดาบใหญ่เริ่มจากข้างไหล่และเปิดด้วยการฟันลง เปลี่ยนระดับและสลับทิศทางกวาดระหว่างคอมโบ
- ปรับจังหวะลงเท้า สะโพก หัวไหล่ และการคืนท่า แผ่นเกราะขยับแยกกัน ชายผ้าคลุมเคลื่อนตามแรงเหวี่ยง
- ค้อนศึกยังใช้สตามินา 44 หน่วยต่อท่าหนัก หลังท่าที่ 2 ลดเวลารอก่อนฟื้นแรงจาก 0.65 เหลือ 0.62 วินาที ทำให้เริ่มจาก 100 หน่วยแล้วตีครบชุดบนพื้นปกติได้ พื้นที่น้ำขังยังลดการฟื้นแรง
- ใช้ได้ทั้ง Story Run และ Classic Run บนคีย์บอร์ดและจอสัมผัส ใช้เซฟเดิมจาก v4.0 ได้

### English summary

- Tap **J** four times for the updated light combo (+15% on the fourth strike) or **K** three times for the new heavy combo (+25% on the third). Touch controls work the same way. Queue one follow-up at a time.
- The final heavy swing has an interruptible wind-up. It adds 160 ms for the greatsword, 130 ms for the spear, 220 ms for the warhammer and 100 ms for the twin blades. Switching attack types starts a new chain.
- New ready stances, footwork, armour movement and cape motion apply to all four weapons. The stamina HUD shows the length and progress of the current sequence.
- The second heavy hammer swing starts regenerating stamina 30 ms earlier. A full 100-point bar now supports the whole chain on dry ground.
- Both modes retain v4.0 save compatibility.
