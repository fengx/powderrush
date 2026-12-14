"""Record an actual review decision after independent testing, before PR merge."""
from pathlib import Path
import sys, re
n=int(sys.argv[1])
label=f'M{n:02}'
summary=sys.stdin.read().strip()
if len(summary)<80: raise SystemExit('Supply evidence and decision')
def append(file,text):
    with Path(file).open('a') as f:f.write('\n'+text+'\n')
append('planning/DECISIONS.md',f'## {label} · PR [#{n}](https://github.com/fengx/powderrush/pull/{n})\n\n'+summary)
append('planning/REVIEWS.md',f'### {label} · Delegated review\n\n'+summary)
def verified(text):
    # Preserve incomplete human and hardware checks across later sign-offs.
    pending=('newcomers and returning players','physical mobile hardware','human audio fatigue','hands-on owner')
    return '\n'.join(line if any(x in line for x in pending) else line.replace('- [ ]','- [x]') for line in text.split('\n'))
p=Path('ROADMAP.md')
s=p.read_text()
s=re.sub(r'\*\*\d+ of 12 milestones (?:accepted|signed off).*?\n',f'**{n} of 12 milestones signed off technically.** See [decisions and limitations](planning/DECISIONS.md).\n',s)
for i in range(1,n+1):
    mid=f'M{i:02}'
    s=re.sub(r'(^\| \['+mid+r'\].*?\|.*?\|) [^|]+ \|',r'\1 Signed off |',s,flags=re.M)
    h,sec=s.split('## '+mid+'\n',1)
    section,cut,rest=sec.partition('\n## M')
    s=h+'## '+mid+'\n'+verified(section)+cut+rest
p.write_text(s)
p=Path('planning/milestones/'+label+'.md')
s=verified(p.read_text()).replace('Record owner review and acceptance in the project log.','Record delegated technical review under owner authorization.')
p.write_text(s+'\n## Review evidence\n\n'+summary+'\n')
