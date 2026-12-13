#!/bin/bash
# Sequential brute-force driver: Part A top-up -> Part B sweep -> Part C items.
# Single browser at a time (bf.py opens one per chunk). Checkpoints: JSONL per stage.
cd ~/workspace/bf-data || exit 1
PY=~/workspace/.venv-playwright/bin/python
IDS="drums-disco,drums-boogie,drums-house,curate-deals,quota-melody,levels-verse,levels-peak,wgate-philly,appr-bass,bar8-ending,cf2-follow-off,cf2-bass-ends,ff-live,ff-cosmic,fill-house,fill-italo,cabasa-shaker,arp-italo,arp-munich,t3-chic-funk,t3-italo,t3-bounce-dub,t3-moog-house"
echo "== PART A ==" >> driver.log
$PY bf.py deals ~/workspace/dasco-bruteforce 500 ~/workspace/bf-data/partA.jsonl >> partA.log 2>&1
echo "== PART B ==" >> driver.log
for k in 0 0.5 1 2 3; do
  rm -f partB-k$k.jsonl
  $PY bf.py sweep ~/workspace/dasco-bruteforce $k 120 ~/workspace/bf-data/partB-k$k.jsonl >> partB.log 2>&1
done
echo "== PART C ==" >> driver.log
rm -f partC.jsonl
$PY bf.py items ~/workspace/dasco-earmodel ~/workspace/bf-data/partC.jsonl "$IDS" >> partC.log 2>&1
echo "ALLDONE $(date)" >> driver.log
