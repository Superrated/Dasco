# Static census (PROXY) — from effective runtime tables

HOOK2 patches dumped from the running page: 61

## HOOK2 .out: median 0.55 IQR 0.287 MAD 0.13 (n=61)
- OUTLIER dxtrumpet: 1.043
- OUTLIER moroder: 1.371
- OUTLIER talkbox: 0.065
- OUTLIER polystab: 1.504
- OUTLIER nupluck: 1.294
- OUTLIER pluckbell: 1.295
- OUTLIER widestab: 2.526

## HOOK2 .cut: median 2160 IQR 2.81e+03 MAD 1.05e+03 (n=53)
- OUTLIER flute: 10530.000000000002
- OUTLIER dxbell: 8775
- OUTLIER talkbox: 10125
- OUTLIER voxsynth: 12150.000000000002
- OUTLIER housepiano: 9000
- OUTLIER kalimba: 9000
- OUTLIER whistle: 9000
- OUTLIER pBell: 9000

## HOOK2 .res: median 0.16499999999999998 IQR 0.259 MAD 0.115 (n=42)
- OUTLIER quack: 0.68

## HOOK2 .drv: median 0.4 IQR 0.215 MAD 0.1 (n=40)

## HOOK2 .fe: median 1.55 IQR 1.35 MAD 0.65 (n=50)
- OUTLIER junopluck: 4

## HOOK2 .cho: median 0.3 IQR 0.2 MAD 0.05 (n=61)
- OUTLIER solinalead: 0.95
- OUTLIER supersaw: 0.65
- OUTLIER junopoly: 0.85
- OUTLIER silkpoly: 0.8

## HOOK2 .pl: median 0.25 IQR 0.195 MAD 0.1 (n=61)
- OUTLIER widestab: 0.7

## HOOK2 .a: median 0.005 IQR 0.025 MAD 0.004 (n=53)
- OUTLIER fmsax: 0.045
- OUTLIER warmbrass: 0.06
- OUTLIER solinalead: 0.05
- OUTLIER flute: 0.07
- OUTLIER pStr: 0.22
- OUTLIER softhorns: 0.05

## HOOK2 .r: median 0.22 IQR 0.2 MAD 0.1 (n=53)
- OUTLIER spacelead: 0.6
- OUTLIER pStr: 0.6
- OUTLIER silkpoly: 0.6
- OUTLIER steelpan: 0.6

## HOOK2 .vel: median 0.8 IQR 0.3 MAD 0.15 (n=47)

## HOOK2 .drift: median 0.375 IQR 0.2 MAD 0.075 (n=52)
- OUTLIER warmbrass: 0.9
- OUTLIER velvetstab: 0.8
- OUTLIER fatsoft: 0.7
- OUTLIER ridestab: 0.8
- OUTLIER lofisq: 1
- OUTLIER lofistab: 1
- OUTLIER tapekeys: 1

## HOOK2 .gl: median 0.05 IQR 0.0225 MAD 0.01 (n=14)
- OUTLIER odyssey: 0.12

## HOOK2 layer counts: [0, 1, 2, 3, 6, 7] (dx patches have L=0: 8)
## HOOK2 max layer detune (cents): median 0 — outliers:
- OUTLIER velvetstab: 14
- OUTLIER polystab: 13
- OUTLIER frenchfilter: 14
- OUTLIER supersaw: 18
- OUTLIER widestab: 23.400000000000002
- OUTLIER lofistab: 16

# TRIM (dB, negative = quieter) per family

## TRIM drums: median -0.9 dB, range -3.4..3.5 (n=15)

## TRIM perc: median 3.7 dB, range -3..8 (n=16)

## TRIM bass: median 2.0 dB, range -4.9..8.9 (n=20)

## TRIM chank: median 4.4 dB, range 2.2..7.3 (n=14)

## TRIM keys: median -1.3499999999999999 dB, range -9.5..7.3 (n=16)

## TRIM lead: median 3 dB, range -5..12.7 (n=47)

## TRIM hstr: median 3.2 dB, range -1.5..7.4 (n=17)

# GTRP (chank) census

## GTRP .hp: median 290.0 (n=14)

## GTRP .lp: median 7150.0 (n=14)

## GTRP .cab: median 1.15 (n=10)

## GTRP .dbl: median 0.375 (n=2)

## GTRP .wah: median 0 (n=4)

## GTRP .ph: median 0.8 (n=5)

## GTRP .ch: median 0 (n=3)

## GTRP g.ring: median 0.16 — outliers:
- OUTLIER muted: 0.03
- OUTLIER phase: 0.24
- OUTLIER chorus: 0.26

# STRP (strings) census

## STRP .reg: median 0.5 (n=13)

## STRP .a: median 0.14 (n=17)
- OUTLIER pstr: 0.42
- OUTLIER juno: 0.45

## STRP .sh: median 0.235 (n=4)

## STR_LV (strings level trims):
{'solina': {'sw': -5.1, 'li': -2.7, 'hi': -1.7}, 'philly': {'sw': -5.7, 'li': -5.1, 'hi': -4.4}, 'obx': {'sw': -3, 'li': -1.2, 'hi': -2.7}, 'juno': {'sw': -4.4, 'li': -4.6, 'hi': -4.7}, 'polysix': {'sw': -4.9, 'li': -3.9, 'hi': -4.4}, 'violins': {'sw': -7.5, 'li': -5.1, 'hi': -6.3}, 'pizz': {'sw': 0.8, 'li': 6, 'hi': -3.2}, 'orch': {'sw': -4.4, 'li': -3.2, 'hi': -17.5}, 'harp': {'sw': 2.7, 'li': 9.3, 'hi': -1.2}, 'glass': {'sw': -0.6, 'li': -2.5, 'hi': -4.8}, 'pstr': {'sw': -6.6, 'li': 2.8, 'hi': -3.2}, 'pstrhi': {'sw': -5, 'li': 1.5, 'hi': -7.4}, 'pbrsec': {'sw': -2.5, 'li': 3.1, 'hi': -7}, 'pfmstr': {'sw': -6.3, 'li': 4.4, 'hi': -1.6}, 'spicc': {'sw': 0, 'li': 1.8, 'hi': -4}, 'marimba': {'sw': 0, 'li': 3.9, 'hi': -3.6}, 'celesta': {'sw': 0, 'li': 0, 'hi': 0}}

## LEAD_TRIM_323:
{'dxclav': -2, 'dxclav3': -2, 'dxtrumpet': -3, 'solinalead': 0.7, 'dxbell': -2.5, 'flute': 2, 'voxsynth': 0, 'kalimba': -3.5, 'spacelead': -3.5, 'italosq': 4.3, 'moroder': 4.9, 'talkbox': 4.7, 'nupluck': 1.8, 'sublead': -4.9, 'widestab': -4.2, 'frenchfilter': -2.3, 'glasskeys': -2.3, 'junopluck': -1.5, 'tapekeys': -5, 'junopoly': -1, 'steelpan': -4}