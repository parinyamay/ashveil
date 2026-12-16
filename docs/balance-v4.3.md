# ASHVEIL v4.3 · Combat laboratory

Baseline [v4.2.1](https://github.com/parinyamay/ashveil/tree/5b38970) → v4.3. Seed 17, fixed 60 Hz simulation. Use the same v4.3 script and controller policy for both builds.

```sh
node scripts/balance.cjs .
node scripts/balance.cjs . --json
node scripts/balance.cjs /path/to/extracted-v4.2.1 --json
```

## เส้นทางเต็ม · Full routes

เวลาเป็นวินาทีในเกม ตัดเวลาคิด เลือกพร และช่วงหยุดภาพออก นาฬิกาแข่งขันจริงใน v4.3 นับเวลาเลือกพรและหยุดภาพด้วย ตัวเลขชุดนี้ใช้เปรียบเทียบสมดุลเท่านั้น

|Weapon|Route|Seconds|Boss room|HP lost|
|---|---|---:|---:|---:|
|sword|trial|166 → 214|43 → 79|180 → 299|
|sword|woods|574 → 656|17 → 74|323 → 423|
|sword|gaol|602 → 687|17 → 74|379 → 458|
|spear|trial|179 → 204|46 → 75|179 → 350|
|spear|woods|599 → 706|17 → 71|572 → 613|
|spear|gaol|667 → 742|17 → 71|654 → 739|
|hammer|trial|136 → 192|26 → 78|134 → 243|
|hammer|woods|584 → 680|14 → 61|458 → 675|
|hammer|gaol|600 → 679|14 → 61|718 → 893|
|twins|trial|194 → 238|55 → 112|176 → 151|
|twins|woods|711 → 775|21 → 86|655 → 773|
|twins|gaol|766 → 836|21 → 86|945 → 1005|

## การดวล · Isolated duels

Each weapon faces Guard, Hound, Brute, Shield Knight and Wraith from 80 units away. Four policies rush with light attacks, roll and punish, maintain spacing or parry. Each scenario runs once. Times include approach and only average wins. Other means include defeats. No hit includes blocks, interruptions and swings without contact. A completed chain counts a finisher that lands. Wind-up and recovery measure cumulative enemy time per duel.

|Weapon|Wins / 20|Seconds|HP lost|Min stamina|Chains|No hit|Wind-up (s)|Recovery (s)|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|sword|20 → 20|4.86 → 2.46|12.9 → 11.8|41.0 → 46.5|2 → 2|35% → 25%|2.15 → 1.13|2.21 → 0.83|
|spear|20 → 19|2.62 → 1.96|12.9 → 14|40.9 → 48.1|2 → 3|26% → 28%|1.17 → 1.23|0.87 → 0.64|
|hammer|17 → 19|5.25 → 2.56|26 → 14.6|33 → 31.2|0 → 0|64% → 40%|6.88 → 2.28|8.65 → 2.35|
|twins|19 → 19|2.08 → 2.1|6.2 → 6.3|41.6 → 41.3|0 → 1|20% → 20%|0.95 → 1.06|0.64 → 0.64|

## ข้อสังเกต · Limits

- เวลาดวลเฉลี่ยแยกอาวุธอยู่ในช่วงเป้า 1–4 วินาที ผลนี้รวมสี่แนวเล่น อาวุธบางแบบยังแพ้โล่เมื่อยืนตีจากด้านหน้า
- วัด Elite ด้วย Warden เดี่ยวในคุก ข้อมูลดิบแยกตามนโยบายอยู่ในผล `--json` ประเภท `elite` ส่วน `keeper` เป็นการดวลแยกที่ไม่มีพร
- ผู้เล่นจำลองชนะ Warden 16/16 ครั้ง ใช้ 4.72–16.92 วินาที เฉลี่ย 8.46 วินาที บางรอบเร็วกว่าช่วงทดลอง 8–20 วินาที
- บอส Story ใช้ 61–86 วินาที ส่วน Trial ใช้ 75–112 วินาทีในห้องบอส ดาบคู่ยังช้าที่สุดเมื่อเล่นด้วยนโยบายนี้
- No human timing study or physical device benchmark has been performed. The route pilot uses common input thresholds across weapons and reacts to visible cues at simulation speed. It does not optimize each weapon. The 15% target is evaluated as deviation from the four-weapon mean, not the fastest-to-slowest spread.

## Decisions

- Hound now telegraphs for 0.63 s and recovers for 0.88 s. At 0.56 s, the defensive hammer pilot needed 32.65 s against this single enemy. The extra lead time gives the slower swing a chance to connect.
- The Elite Warden uses 1.65× HP. At 1.35× the mean was 5.99 s. At 1.85× one policy failed. Other elites retain 1.35×.
- The Keeper moved from 780 to 3,600 HP and Trial Veyr from 570 to 900. These values target the duration of a fight with the full route's boons. A lower-output human build may take longer.
- Mean Trial times across weapons went from 168.75 to 212 s. The slowest run finished 12.3% above the new mean. The 46 s span between hammer and twins remains a reason to test with human runners. SS now requires under 180 s and S under 240 s. Combat hit stop counts on the new ruleset.
- Hit stop in milliseconds is 25 for twins, 35 for spear, 45 for sword, 60 for hammer, 70 for heavy hits, 90 for heavy finishers, 80 for parries and 110 for critical counters. Hits in one simulation tick take the maximum delay.
