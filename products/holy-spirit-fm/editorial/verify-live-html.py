"""Exact HTML byte comparison, allowing only Cloudflare's one-click Web Analytics beacon."""
from pathlib import Path
import re
import sys

# Cloudflare's automatically injected beacon may be versioned and wrapped in
# its documented comments. Restrict this exception to its recognized script
# with data-cf-beacon, and require the rest of the HTML to be byte-identical.
beacon = re.compile(
    rb'(?:<!-- Cloudflare (?:Web|Pages) Analytics -->[\t\r\n ]*)?'
    rb'<script\b(?=[^>]*\bsrc=["\']https://static\.cloudflareinsights\.com/beacon\.min\.js(?:/[A-Za-z0-9._-]+)?["\'])'
    rb'(?=[^>]*\bdata-cf-beacon=["\'])[^>]*></script>'
    rb'(?:[\t\r\n ]*<!-- (?:End Cloudflare Web Analytics|Cloudflare Pages Analytics) -->)?',
    re.I,
)

def matches(expected, actual):
    if expected == actual:
        return True
    if beacon.search(expected):
        return False
    found = list(beacon.finditer(actual))
    if len(found) != 1:
        return False
    match = found[0]
    before, after = actual[:match.start()], actual[match.end():]
    return any(expected == candidate for candidate in (
        before+after, before.removesuffix(b'\n')+after, before+after.removeprefix(b'\n'),
        before.removesuffix(b'\r\n')+after, before+after.removeprefix(b'\r\n'),
        before.removesuffix(b'\n')+after.removeprefix(b'\n'),
        before.removesuffix(b'\r\n')+after.removeprefix(b'\r\n'),
    ))

if __name__ == '__main__':
    if len(sys.argv) != 3 or not matches(*(Path(p).read_bytes() for p in sys.argv[1:])):
        sys.exit(1)
