import unittest
from datetime import datetime, timezone
from sync import CHANNEL, parse
class PublicFeedTest(unittest.TestCase):
    def test_verified_only(self):
        def entry(id, title, published):
            return f'<entry><yt:videoId>{id}</yt:videoId><yt:channelId>{CHANNEL}</yt:channelId><title>{title}</title><published>{published}</published></entry>'
        fixture = '<feed xmlns="http://www.w3.org/2005/Atom" xmlns:yt="http://www.youtube.com/xml/schemas/2015"><id>yt:channel:'+CHANNEL[2:]+'</id>'+entry('jSwdapYO_wI','聖靈FM 02','2027-01-01T12:00:00Z')+entry('S_GHb9rhR6Q','一週一頌','2026-12-30T12:00:00Z')+entry('HLGH8bFjxxs','聖靈FM 03','2027-01-08T12:00:00Z')+'</feed>'
        now=datetime(2027,1,1,16,tzinfo=timezone.utc)
        self.assertEqual([(x['id'],x['kind']) for x in parse(fixture,now)],[('jSwdapYO_wI','film'),('S_GHb9rhR6Q','song')])
        with self.assertRaises(ValueError): parse(fixture.replace('yt:channel:'+CHANNEL[2:],'yt:channel:other'),now)
if __name__ == '__main__': unittest.main()
