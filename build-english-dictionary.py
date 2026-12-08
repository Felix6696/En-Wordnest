"""Build a read-only English supplement from the same licensed ECDICT CSV source.

Usage: python build-english-dictionary.py PATH_TO_SOURCE.tgz
No user notebook data is read or changed.
"""
import csv
import io
import json
import re
import sys
import tarfile
from pathlib import Path

def build(source, target):
    shards={}
    with tarfile.open(source) as archive:
        member=next(m for m in archive.getmembers() if m.name.endswith('/ecdict.csv'))
        rows=csv.DictReader(io.TextIOWrapper(archive.extractfile(member),encoding='utf-8-sig'))
        for row in rows:
            if not row['definition'].strip():continue
            word=row['word'].strip().lower()
            bucket=word[:2] if re.fullmatch('[a-z]{2}',word[:2]) else 'other'
            shards.setdefault(bucket,{})[word]=row['definition'].replace('\\n','\n')
    for bucket,words in shards.items():
        (target/f'english-{bucket}.json').write_text(json.dumps(words,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    print('English entries:',sum(map(len,shards.values())),'; shards:',len(shards))

if __name__=='__main__':
    build(sys.argv[1],Path(__file__).resolve().parent/'assets')
