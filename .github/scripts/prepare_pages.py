"""Populate Pages downloads from the signed, verified release artifacts."""
from pathlib import Path
import hashlib
import json
import os
import re
import shutil
import subprocess

target = Path('_site')
target.mkdir()
for name in ('index.html', 'style.css', 'wechat.js', '.nojekyll'):
    shutil.copyfile(name, target/name)
for folder in ('assets','updates'):
    shutil.copytree(folder, target/folder)
downloads = target/'downloads'
downloads.mkdir()
repository = os.environ['SITE_REPOSITORY']
packages = json.loads(Path('release-packages.json').read_text('utf-8'))
assert len(packages) == 2
for item in packages:
    name, tag = item['filename'], item['releaseTag']
    assert re.fullmatch(r'[A-Za-z0-9_.-]+\.(?:apk|ipa)', name) and re.fullmatch(r'[a-z0-9.-]+', tag)
    assert re.fullmatch(r'[0-9a-f]{64}', item['sha256'])
    subprocess.run(['gh','release','download',tag,'--repo',repository,
                    '--pattern',name,'--dir',str(downloads)],check=True)
    file = downloads/name
    assert file.stat().st_size == item['bytes'], name
    with file.open('rb') as stream:
        assert hashlib.file_digest(stream,'sha256').hexdigest() == item['sha256'], name
    print('Included and verified',name,flush=True)

