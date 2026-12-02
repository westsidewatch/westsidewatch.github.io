#!/usr/bin/env python3
"""Import verified Holy Spirit FM Git bundle into the publication branch.
Requires Python 3 and Git; uses the host's existing Git authentication.
No content conversion, no force-push, no writes to main.
"""
import argparse
import hashlib
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

BRANCH = 'production/holy-spirit-fm-book'
DEST = Path('publishing/holy-spirit-fm/print-archive')
NAME = re.compile(r'BM(?:00[1-9]|0[12][0-9]|03[0-6])-V[0-9]+-print-proof\.pdf')

def git(*args, cwd=None):
    return subprocess.check_output(['git', *map(str, args)], cwd=cwd, text=True).strip()

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def verify(directory):
    files = {}
    for line in (directory / 'SHA256SUMS').read_text(encoding='utf-8').splitlines():
        sha, name = line.split('  ', 1)
        if not NAME.fullmatch(name) or not re.fullmatch(r'[0-9a-f]{64}', sha) or name in files:
            raise ValueError('Invalid archive entry: ' + name)
        p = directory / name
        if not p.is_file() or p.is_symlink() or digest(p) != sha:
            raise ValueError('Missing or corrupted PDF: ' + name)
        with p.open('rb') as f:
            if f.read(5) != b'%PDF-':
                raise ValueError('Invalid PDF header: ' + name)
        files[name] = sha
    if not files or {p.name for p in directory.glob('*.pdf')} != set(files):
        raise ValueError('Incomplete archive manifest')
    return files

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('bundle', type=Path)
    ap.add_argument('--remote', default='https://github.com/westsidewatch/westsidewatch.github.io.git')
    ap.add_argument('--publish', action='store_true', help='Explicitly commit and push PDF originals to the publication branch')
    args = ap.parse_args()
    bundle = args.bundle.resolve(strict=True)
    with tempfile.TemporaryDirectory(prefix='holy-spirit-fm-archive-') as tmp:
        root = Path(tmp)
        git('clone', '--quiet', '--branch', 'print-archive', '--', bundle, root/'incoming')
        git('fsck', '--full', cwd=root/'incoming')
        incoming = root/'incoming'/'print'
        files = verify(incoming)
        print('Verified', len(files), 'input PDFs')
        if not args.publish:
            print('Verification only; nothing pushed.')
            return
        git('clone', '--quiet', '--single-branch', '--branch', BRANCH, '--', args.remote, root/'target')
        repo = root/'target'
        dest = repo/DEST
        dest.mkdir(parents=True, exist_ok=True)
        if (dest/'SHA256SUMS').exists():
            verify(dest)
        for name, sha in files.items():
            p = dest/name
            if p.exists() and (p.is_symlink() or digest(p) != sha):
                raise ValueError('Refusing to replace existing version: ' + name)
            if not p.exists():
                shutil.copyfile(incoming/name, p)
        sums = {p.name: digest(p) for p in dest.glob('*.pdf')}
        if any(not NAME.fullmatch(name) for name in sums):
            raise ValueError('Unexpected PDF name in destination archive')
        (dest/'SHA256SUMS').write_text(''.join(f'{sha}  {name}\n' for name, sha in sorted(sums.items())), encoding='utf-8')
        verify(dest)
        paths = [DEST/name for name in sorted(sums)] + [DEST/'SHA256SUMS']
        # The publication branch deliberately ignores working PDFs. Stage only
        # verified archival originals, not unrelated artwork or working files.
        git('add', '-f', '--', *paths, cwd=repo)
        for name, sha in sums.items():
            staged = subprocess.check_output(['git', 'show', ':'+str(DEST/name)], cwd=repo)
            if hashlib.sha256(staged).hexdigest() != sha:
                raise ValueError('Git index changed PDF bytes: ' + name)
        if git('status', '--porcelain', cwd=repo):
            git('commit', '-m', 'Archive verified original print PDFs', cwd=repo)
            git('push', 'origin', f'HEAD:refs/heads/{BRANCH}', cwd=repo)
        commit = git('rev-parse', 'HEAD', cwd=repo)
        git('clone', '--quiet', '--single-branch', '--branch', BRANCH, '--', args.remote, root/'readback')
        got = verify(root/'readback'/DEST)
        if any(got.get(name) != sha for name, sha in files.items()):
            raise ValueError('Remote readback differs from input')
        print('Verified remote readback:', len(files), 'PDFs; commit', commit)

if __name__ == '__main__':
    main()
